import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import { parsedResumeSchema } from "@/lib/schemas/resume";
import { validateServerEnv } from "@/lib/env";

export async function POST(request: Request) {
  try {
    validateServerEnv();
    // 1. Parse FormData
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file was uploaded." },
        { status: 400 }
      );
    }

    // 2. Validate format and size (5MB)
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type. Only PDF and DOCX documents are accepted." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File exceeds the 5MB size limit." },
        { status: 400 }
      );
    }

    // 3. Extract text
    let extractedText = "";
    const arrayBuffer = await file.arrayBuffer();

    if (file.type === "application/pdf") {
      const parser = new PDFParse({ data: arrayBuffer });
      try {
        const pdfData = await parser.getText();
        extractedText = pdfData.text;
      } finally {
        await parser.destroy();
      }
    } else {
      const buffer = Buffer.from(arrayBuffer);
      const docxData = await mammoth.extractRawText({ buffer });
      extractedText = docxData.value;
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: "Could not extract any text from the document. Please check if the file contains text." },
        { status: 400 }
      );
    }

    // 4. Set up Gemini API Client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is not configured on the server." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // 5. Query Gemini to structure the text
    const prompt = `
You are an expert ATS (Applicant Tracking System) resume parsing engine.
You are given the raw extracted text of a candidate's resume.
Your job is to analyze and parse this resume text into a single structured JSON object.

Raw Resume Text:
"""
${extractedText}
"""

Instructions:
- Extract all fields listed below.
- Do NOT include any markdown code blocks like \`\`\`json or \`\`\` around the JSON output. 
- Return ONLY the raw JSON string starting with '{' and ending with '}'. No conversational introduction or wrap-ups.
- For list arrays (skills, experience, projects, education, certifications), if none are found, return an empty array [].
- Make sure experience descriptions are clean summaries.
- Technologies in projects should be extracted as an array of strings.

Match this JSON structure:
{
  "name": "Full name of candidate",
  "email": "Email address of candidate",
  "phone": "Phone number",
  "location": "Candidate location (City, State, Country)",
  "linkedin": "LinkedIn profile link",
  "github": "GitHub profile link",
  "portfolio": "Personal website or portfolio link",
  "summary": "Brief professional summary of the candidate's experience and target goal",
  "skills": ["language", "framework", "tool", "concept"],
  "experience": [
    {
      "role": "Position / Job title",
      "company": "Employer Name",
      "duration": "Duration (e.g. 2022 - Present or Jan 2021 - Sep 2023)",
      "description": "Responsibilities and key achievements"
    }
  ],
  "education": [
    {
      "degree": "Degree / Major",
      "institution": "School or University Name",
      "year": "Graduation Year"
    }
  ],
  "projects": [
    {
      "title": "Project Title",
      "description": "Project details and quantitative outcomes",
      "technologies": ["React", "TypeScript", "Tailwind"]
    }
  ],
  "certifications": ["Certification name or bootcamp completions"]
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

    // 7. Parse and Validate via Zod schema
    let parsedJson;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch (err) {
      console.error("Gemini failed to output valid JSON string:", responseText, err);
      return NextResponse.json(
        { error: "The AI parsing engine did not return valid JSON. Please try again." },
        { status: 500 }
      );
    }

    const validatedData = parsedResumeSchema.parse(parsedJson);

    return NextResponse.json(validatedData);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Internal Server Error during resume parsing.";
    console.error("Resume parsing endpoint crash:", error);
    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
