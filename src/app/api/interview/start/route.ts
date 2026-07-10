import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getDocument, addDocument } from "@/lib/firebase/firestore";
import { interviewStartInputSchema } from "@/lib/schemas/interview";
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

    // 2. Validate input payload
    const body = await request.json();
    const validatedInput = interviewStartInputSchema.parse(body);
    const { role, difficulty, experience, resumeId } = validatedInput;

    // 3. Load user's parsed resume from Firestore
    const { data: resumeDoc, error: fetchError } = await getDocument("resumes", resumeId);
    if (fetchError || !resumeDoc) {
      return NextResponse.json(
        { error: "Parsed resume not found. Please upload your resume first." },
        { status: 404 }
      );
    }

    if (resumeDoc.userId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized access to this resume document." },
        { status: 403 }
      );
    }

    const parsedResume = resumeDoc.parsedResume;

    // 4. Initialize Gemini API Client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured on the server." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // 5. Generate 10 baseline questions matching candidate credentials
    const prompt = `
You are an expert AI technical interviewer.
Your task is to generate exactly 10 interview questions for a candidate preparing for the target job role.

Target Job Role: ${role}
Target Difficulty Level: ${difficulty}
Experience Level: ${experience}

Candidate's Parsed Resume Data:
${JSON.stringify(parsedResume, null, 2)}

Instructions:
- The questions must be tailored to the candidate's resume (relevance to their listed skills, projects, work experience) and the target job role.
- Keep the questions concise, clear, and professional.
- The questions should progress logically in depth.
- Return ONLY a valid raw JSON array containing exactly 10 question strings. Do NOT include markdown code blocks like \`\`\`json or \`\`\` around the JSON output. The response must start with '[' and end with ']'.

Example output format:
[
  "Question 1 text here...",
  "Question 2 text here..."
]
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Clean Markdown wrapper symbols if present
    let jsonText = responseText.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```[a-zA-Z]*\s*/, "");
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.replace(/\s*```$/, "");
    }
    jsonText = jsonText.trim();

    let questions: string[];
    try {
      questions = JSON.parse(jsonText);
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Invalid array shape.");
      }
    } catch (err) {
      console.error("Gemini failed to output valid JSON array of questions:", responseText, err);
      return NextResponse.json(
        { error: "AI interview generator failed to output structured questions. Please try again." },
        { status: 500 }
      );
    }

    // 6. Save the new session into Firestore 'interviewSessions' collection
    const firestoreResult = await addDocument("interviewSessions", {
      userId,
      role,
      difficulty,
      experience,
      resumeId,
      status: "active",
      currentQuestion: 1,
      totalQuestions: 10,
      questions: questions,
      duration: 0,
    });

    if (firestoreResult.error) {
      console.error("Failed to create Firestore interview session:", firestoreResult.error);
      return NextResponse.json(
        { error: "Failed to initialize interview database log." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      sessionId: firestoreResult.id,
      questions: questions,
      currentQuestion: 1,
      totalQuestions: 10
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error during interview start.";
    console.error("Interview start API error:", error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
