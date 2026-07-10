import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getDocument, addDocument } from "@/lib/firebase/firestore";
import { atsAnalysisSchema } from "@/lib/schemas/ats";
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

    // 2. Read request body parameters
    const { resumeId, jobTitle, jobDescription } = await request.json();

    if (!resumeId || !jobDescription || !jobDescription.trim()) {
      return NextResponse.json(
        { error: "Missing required parameters: resumeId and jobDescription." },
        { status: 400 }
      );
    }

    // 3. Load parsed resume from Firestore. Never trust client-side resume data.
    const { data: resumeDoc, error: fetchError } = await getDocument("resumes", resumeId);
    
    if (fetchError || !resumeDoc) {
      return NextResponse.json(
        { error: "Resume document not found. Please upload a resume first." },
        { status: 404 }
      );
    }

    // 4. Verify ownership
    if (resumeDoc.userId !== userId) {
      return NextResponse.json(
        { error: "Access denied. You do not own this resume." },
        { status: 403 }
      );
    }

    const parsedResume = resumeDoc.parsedResume;

    // 5. Query Gemini API
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured on the server." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are an expert ATS (Applicant Tracking System) compatibility scanning engine.
Your task is to analyze the candidate's parsed resume and compare it against the target Job Description to determine fit and identify gaps.

Candidate Resume Data (JSON format):
${JSON.stringify(parsedResume, null, 2)}

Target Job Description:
"""
${jobDescription}
"""

Instructions:
- Calculate compatibility metrics based on:
  1. Skills Match: Presence of required technical and soft skills.
  2. Experience Match: Duration, roles, and relevance of work history.
  3. Education Match: Academic degrees matching requirements.
  4. Keyword Coverage: Match percentage of specific technical nouns.
  5. Resume Completeness: Completeness of details.
- Provide lists of strengths, weaknesses, matched keywords, and missing keywords.
- Provide a list of actionable recommendations to modify the resume to fit the JD better.
- Do NOT include any markdown code blocks like \`\`\`json or \`\`\` around the JSON output. 
- Return ONLY the raw JSON string starting with '{' and ending with '}'. No conversational introduction or wrap-ups.

Match this JSON structure:
{
  "score": 68, // Compatibility match rate out of 100
  "matchingSkills": ["React", "TypeScript"], // Specific skills matching the JD
  "missingSkills": ["Next.js App Router", "framer-motion"], // Skills mentioned in JD but missing in resume
  "keywordCoverage": 55, // Percent keyword match count (0-100)
  "strengths": ["Strong frontend engineering background", "Solid TypeScript capability"], // Bullet points
  "weaknesses": ["No animated interactions mentioned", "Missing deployment pipelines experience"], // Bullet points
  "recommendations": [
    {
      "title": "Integrate App Router details",
      "description": "Your resume mentions Next.js generically. Rewrite experiences to explicitly mention Next.js App Router."
    }
  ],
  "missingKeywords": ["Next.js App Router", "framer-motion", "CI/CD"],
  "matchedKeywords": ["React", "TypeScript", "Tailwind CSS"]
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // 6. Clean Markdown symbols if LLM included them
    let jsonText = responseText.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```[a-zA-Z]*\s*/, "");
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.replace(/\s*```$/, "");
    }
    jsonText = jsonText.trim();

    // 7. Parse and Validate via Zod
    let parsedJson;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch (err) {
      console.error("Gemini failed to output valid JSON for ATS scan:", responseText, err);
      return NextResponse.json(
        { error: "The AI analysis engine did not return valid JSON. Please try again." },
        { status: 500 }
      );
    }

    const validatedData = atsAnalysisSchema.parse(parsedJson);

    // 8. Save analysis into Firestore 'atsReports' collection
    const firestoreResult = await addDocument("atsReports", {
      userId,
      resumeId,
      jobTitle: jobTitle || "Target Position",
      jobDescription,
      analysis: validatedData,
    });

    if (firestoreResult.error) {
      console.error("Failed to save ATS report to Firestore:", firestoreResult.error);
    }

    // Return the result combined with the report ID from Firestore
    return NextResponse.json({
      id: firestoreResult.id,
      ...validatedData
    });
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error during ATS analysis.";
    console.error("ATS scan endpoint error:", error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
