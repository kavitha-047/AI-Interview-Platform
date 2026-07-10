import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { addDocument, updateDocument, getDocument } from "@/lib/firebase/firestore";
import { interviewSubmitInputSchema } from "@/lib/schemas/interview";

export async function POST(request: Request) {
  try {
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
    const validatedInput = interviewSubmitInputSchema.parse(body);
    const { sessionId, questionNumber, question, answer, duration } = validatedInput;

    // 3. Load the session to check ownership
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

    // 4. Save answer to 'interviewAnswers' collection
    const saveAnswerResult = await addDocument("interviewAnswers", {
      sessionId,
      questionNumber,
      question,
      answer,
      followUp: "", // Default followUp field placeholder
    });

    if (saveAnswerResult.error) {
      console.error("Failed to save answer in Firestore:", saveAnswerResult.error);
      return NextResponse.json(
        { error: "Failed to save answer to database." },
        { status: 500 }
      );
    }

    // 5. Update session's accumulated duration and updatedAt timestamp
    const updateSessionResult = await updateDocument("interviewSessions", sessionId, {
      duration,
    });

    if (updateSessionResult.error) {
      console.error("Failed to update session elapsed duration:", updateSessionResult.error);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error during answer submission.";
    console.error("Answer submission API error:", error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
