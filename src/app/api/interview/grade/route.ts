import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getDocument, updateDocument, queryDocuments } from "@/lib/firebase/firestore";
import { where } from "firebase/firestore";
import { interviewEvaluationSchema, type InterviewEvaluation } from "@/lib/schemas/interview";
import { validateServerEnv } from "@/lib/env";

export async function POST(request: Request) {
  try {
    validateServerEnv();
    // 1. Authenticate via cookies session token
    const cookieStore = await cookies();
    const userId = cookieStore.get("session-token")?.value;

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 }
      );
    }

    // 2. Validate input parameters
    const body = await request.json();
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required." },
        { status: 400 }
      );
    }

    // 3. Load the session
    const { data: sessionDoc, error: sessionError } = await getDocument("interviewSessions", sessionId);
    if (sessionError || !sessionDoc) {
      return NextResponse.json(
        { error: "Interview session not found." },
        { status: 404 }
      );
    }

    if (sessionDoc.userId !== userId) {
      return NextResponse.json(
        { error: "Access denied. You do not own this session." },
        { status: 403 }
      );
    }

    // If it has already been evaluated, return it immediately to conserve API usage
    if (sessionDoc.evaluation) {
      return NextResponse.json(sessionDoc.evaluation);
    }

    // 4. Fetch all answers submitted in this session
    const { data: answersDoc, error: answersError } = await queryDocuments(
      "interviewAnswers",
      where("sessionId", "==", sessionId)
    );

    if (answersError || !answersDoc || answersDoc.length === 0) {
      return NextResponse.json(
        { error: "No answers found for this interview session. Cannot evaluate." },
        { status: 400 }
      );
    }

    // Sort answers ascending by questionNumber
    const sortedAnswers = [...answersDoc].sort(
      (a, b) => (a.questionNumber || 0) - (b.questionNumber || 0)
    );

    // 5. Fetch user's parsed resume
    const { data: resumeDoc } = await getDocument("resumes", sessionDoc.resumeId);
    const parsedResume = resumeDoc?.parsedResume;

    // 6. Setup Gemini Client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured on the server." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Construct the grading prompt
    const prompt = `
You are an expert technical interviewer and executive talent coach.
Your task is to grade the candidate's answers from their completed mock interview session and output a structured feedback JSON.

Context:
Target Job Role: ${sessionDoc.role}
Difficulty Preference: ${sessionDoc.difficulty}

Candidate Resume:
${parsedResume ? JSON.stringify(parsedResume, null, 2) : "Not available"}

Interview Transcript:
${sortedAnswers.map(ans => `Question #${ans.questionNumber}:\nQ: ${ans.question}\nA: ${ans.answer}`).join("\n\n")}

Instructions:
Evaluate the candidate's answers based on the following criteria:
1. overallScore: Scale 0 to 100 representing readiness.
2. technical: Score 0 to 100 evaluating technical accuracy, correctness, and tooling familiarity.
3. communication: Score 0 to 100 evaluating clarity, pace, delivery, and structure.
4. confidence: Score 0 to 100 based on word choices and assertiveness.
5. grammar: Score 0 to 100 tracking syntax correctness and professionalism.
6. problemSolving: Score 0 to 100 for logical breakdowns, detailing edge cases, and explaining approaches.
7. strengths: List of exactly 2-3 major strengths of their answers.
8. weaknesses: List of exactly 2-3 weaknesses or areas needing attention.
9. improvementPlan: List of exactly 2-3 concrete, actionable advice items to help them study.
10. starFeedback: A brief 1-2 sentence review of how they applied the STAR method across the interview:
    - situation: Review of how clearly they described the backgrounds.
    - task: Review of how clearly they specified tasks.
    - action: Review of actions they took.
    - result: Review of the results (pointing out if they lacked metric outcomes).

Output format:
Return ONLY a valid raw JSON object. Do NOT include markdown code blocks like \`\`\`json or \`\`\` around the JSON output.

JSON Schema:
{
  "overallScore": 92,
  "technical": 90,
  "communication": 85,
  "confidence": 89,
  "grammar": 96,
  "problemSolving": 91,
  "strengths": [
    "Excellent SQL knowledge",
    "Strong React fundamentals"
  ],
  "weaknesses": [
    "Improve communication",
    "Explain approach before coding"
  ],
  "improvementPlan": [
    "Practice STAR answers",
    "Improve confidence",
    "Add more real examples"
  ],
  "starFeedback": {
    "situation": "You described the project background cleanly, indicating context parameters.",
    "task": "Your task was clear, outlining your individual role in the projects.",
    "action": "You detailed technical actions, tools, and algorithms accurately.",
    "result": "You lacked quantitative metrics. Include values like throughput, percentages, or PageSpeed metrics."
  }
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    // Clean markdown wraps
    let jsonText = responseText;
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```[a-zA-Z]*\s*/, "");
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.replace(/\s*```$/, "");
    }
    jsonText = jsonText.trim();

    let evaluation: InterviewEvaluation;
    try {
      const parsed = JSON.parse(jsonText);
      // Validate with Zod
      evaluation = interviewEvaluationSchema.parse(parsed);
    } catch (err) {
      console.error("Gemini failed to output valid evaluation JSON:", responseText, err);
      return NextResponse.json(
        { error: "AI grading engine outputted malformed feedback details. Please try again." },
        { status: 500 }
      );
    }

    // 7. Update Firestore session document with evaluation details and mark as completed
    const updateResult = await updateDocument("interviewSessions", sessionId, {
      evaluation,
      status: "completed"
    });

    if (updateResult.error) {
      console.error("Failed to save evaluation to Firestore:", updateResult.error);
    }

    return NextResponse.json(evaluation);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error during interview evaluation.";
    console.error("Interview grading API error:", error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
