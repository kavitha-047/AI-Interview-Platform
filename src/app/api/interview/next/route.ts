import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getDocument, updateDocument, queryDocuments } from "@/lib/firebase/firestore";
import { where } from "firebase/firestore";
import { interviewNextInputSchema } from "@/lib/schemas/interview";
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
    const validatedInput = interviewNextInputSchema.parse(body);
    const { sessionId, lastAnswer } = validatedInput;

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

    const currentQuestionIndex = sessionDoc.currentQuestion; // 1-indexed count of completed questions
    const totalQuestions = sessionDoc.totalQuestions || 10;
    const questionsArray = sessionDoc.questions || [];

    // If candidate has completed all questions, mark the session completed
    if (currentQuestionIndex >= totalQuestions) {
      await updateDocument("interviewSessions", sessionId, {
        status: "completed"
      });
      return NextResponse.json({
        completed: true,
        remainingQuestions: 0
      });
    }

    // 4. Fetch all answers submitted in this session so far to establish context
    const { data: answersDoc, error: answersError } = await queryDocuments(
      "interviewAnswers",
      where("sessionId", "==", sessionId)
    );

    if (answersError) {
      console.error("Failed to query previous answers:", answersError);
    }

    const pastAnswers = answersDoc || [];
    
    // Sort answers ascending by questionNumber
    const sortedAnswers = [...pastAnswers].sort(
      (a, b) => (a.questionNumber || 0) - (b.questionNumber || 0)
    );

    // 5. Fetch user's parsed resume
    const { data: resumeDoc } = await getDocument("resumes", sessionDoc.resumeId);
    const parsedResume = resumeDoc?.parsedResume;

    // Retrieve the pre-planned baseline question for the next step
    const nextBaselineQuestion = questionsArray[currentQuestionIndex] || "Discuss technical concepts.";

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

    // Construct the prompt for adaptive generation
    const prompt = `
You are an expert AI technical interviewer conducting a live mock interview.
Your goal is to evaluate the candidate's last answer and generate the next adapted question.

Context:
Target Job Role: ${sessionDoc.role}
Difficulty Preference: ${sessionDoc.difficulty}

Candidate Resume:
${parsedResume ? JSON.stringify(parsedResume, null, 2) : "Not available"}

Interview Progress:
${sortedAnswers.map(ans => `Q: ${ans.question}\nA: ${ans.answer}`).join("\n\n")}

Last Answer Submitted:
"${lastAnswer}"

Next Planned Topic/Question:
"${nextBaselineQuestion}"

Instructions:
1. Assess the candidate's performance on their Last Answer. 
   - If they did well (accurate, descriptive, mature), increase the next question's difficulty. Add complexity, ask about edge-cases, system designs, scaling issues, or deep implementation.
   - If they struggled (too brief, inaccurate, confused), decrease the difficulty. Focus on fundamental definitions, simpler conceptual models, or basic scenarios.
   - If average, maintain standard difficulty.
2. Adapt the planned topic "${nextBaselineQuestion}" into a natural, conversational question or follow-up question.
3. Ensure the adapted question does not repeat any previous questions.
4. Keep the question text under 3 sentences. No chatty introductions (like "Great job, now let's move on..."). Just return the question.
5. Return ONLY the raw string of the question.
`;

    const result = await model.generateContent(prompt);
    const adaptedQuestionText = result.response.text().trim();

    // 7. Update the questions array in the session document with the adapted question
    const updatedQuestions = [...questionsArray];
    updatedQuestions[currentQuestionIndex] = adaptedQuestionText;

    // Increment currentQuestion index in Firestore session document
    const nextQuestionNumber = currentQuestionIndex + 1;
    
    const updateResult = await updateDocument("interviewSessions", sessionId, {
      currentQuestion: nextQuestionNumber,
      questions: updatedQuestions,
    });

    if (updateResult.error) {
      console.error("Failed to update interviewSession document:", updateResult.error);
    }

    return NextResponse.json({
      completed: false,
      question: adaptedQuestionText,
      questionNumber: nextQuestionNumber,
      remainingQuestions: totalQuestions - nextQuestionNumber
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error during next question generation.";
    console.error("Interview next API error:", error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
