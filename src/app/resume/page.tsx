"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/auth-context";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { handleAppError } from "@/lib/utils/error-handler";
import { addDocument, queryDocuments } from "@/lib/firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase/firebase";
import { where } from "firebase/firestore";
import { calculateResumeScore, generateResumeSuggestions } from "@/lib/utils/resume-scoring";
import { type ParsedResume } from "@/lib/schemas/resume";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FileCode,
  TrendingUp
} from "lucide-react";

const DEMO_RESUME_DATA: ParsedResume = {
  name: "Jane Doe",
  email: "jane.doe@example.com",
  phone: "555-0199",
  location: "San Francisco, CA",
  linkedin: "https://linkedin.com/in/janedoe",
  github: "https://github.com/janedoe",
  portfolio: "", // Trigger portfolio suggestion
  summary: "Product Engineer with 2+ years of experience designing scalable React dashboards, optimizing database queries, and integrating AI microservices. Skilled in UI development, Tailwind systems, and responsive layouts.",
  skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "REST APIs", "Git"],
  experience: [
    {
      role: "Product Engineer",
      company: "TechCorp",
      duration: "2024 - Present",
      description: "Designed responsive dashboard systems, reducing load latency by 35%."
    }
  ],
  education: [
    {
      degree: "B.S. Computer Science",
      institution: "State University",
      year: "2023"
    }
  ],
  projects: [
    {
      title: "InterviewAI Platform",
      description: "AI coaching web application with custom metrics scoring.",
      technologies: ["Next.js", "Tailwind", "Firebase"]
    }
  ],
  certifications: [] // Trigger certifications suggestion
};

export default function ResumePage() {
  const { user, loading: authLoading } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isParsed, setIsParsed] = useState(false);
  const [parsedData, setParsedData] = useState<ParsedResume | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load user's latest parsed resume on mount
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const timer = setTimeout(() => setInitialLoading(false), 0);
      return () => clearTimeout(timer);
    }

    const loadLatestResume = async () => {
      try {
        const { data, error } = await queryDocuments(
          "resumes",
          where("userId", "==", user.uid)
        );

        if (!error && data && data.length > 0) {
          // Sort descending in Javascript to avoid index-creation requirements
          const sorted = [...data].sort((a, b) => {
            const timeA = a.createdAt?.seconds || 0;
            const timeB = b.createdAt?.seconds || 0;
            return timeB - timeA;
          });
          
          const latestDoc = sorted[0];
          setFile(new File([], latestDoc.fileName || "resume.pdf"));
          setParsedData(latestDoc.parsedResume);
          setIsParsed(true);
        }
      } catch (e) {
        console.error("Failed to load user resume:", e);
      } finally {
        setTimeout(() => setInitialLoading(false), 0);
      }
    };

    loadLatestResume();
  }, [user, authLoading]);

  // Handle local file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      // Perform validation
      if (selectedFile.size > 5 * 1024 * 1024) {
        setErrorMsg("File size exceeds 5MB limit. Please upload a smaller file.");
        return;
      }
      
      const allowedTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];
      if (!allowedTypes.includes(selectedFile.type)) {
        setErrorMsg("Unsupported file format. Please upload PDF or DOCX only.");
        return;
      }

      setFile(selectedFile);
      startFileUpload(selectedFile);
    }
  };

  // Perform Firebase Storage upload & API parsing
  const startFileUpload = (selectedFile: File) => {
    if (!user) return;
    setIsUploading(true);
    setUploadProgress(0);
    setIsParsed(false);
    setErrorMsg(null);

    const uniquePath = `resumes/${user.uid}/${Date.now()}_${selectedFile.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const storageRef = ref(storage, uniquePath);
    const uploadTask = uploadBytesResumable(storageRef, selectedFile);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(Math.round(progress));
      },
      (error) => {
        console.error("File upload to Firebase Storage failed:", error);
        const parsedErr = handleAppError(error);
        setErrorMsg(parsedErr.friendlyMessage);
        setIsUploading(false);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);

          // Trigger Next.js API parsing endpoint
          const formData = new FormData();
          formData.append("file", selectedFile);

          const response = await fetch("/api/resume/parse", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            const errRes = await response.json();
            throw new Error(errRes.error || "AI parser encountered an error.");
          }

          const parsedResponse: ParsedResume = await response.json();

          // Save parsed resume structure into Firestore resumes collection
          const firestoreResult = await addDocument("resumes", {
            userId: user.uid,
            resumeUrl: downloadUrl,
            fileName: selectedFile.name,
            parsedResume: parsedResponse,
          });

          if (firestoreResult.error) {
            console.error("Failed to persist parsing log in Firestore:", firestoreResult.error);
          }

          setParsedData(parsedResponse);
          setIsParsed(true);
        } catch (err) {
          const parsedErr = handleAppError(err);
          setErrorMsg(parsedErr.friendlyMessage);
          setFile(null);
        } finally {
          setIsUploading(false);
        }
      }
    );
  };

  // Create demo data and persist to Firestore
  const triggerMockUpload = async () => {
    if (!user) return;
    setIsUploading(true);
    setUploadProgress(0);
    setIsParsed(false);
    setErrorMsg(null);

    // Mock progress ticks
    let tick = 0;
    const interval = setInterval(() => {
      tick += 25;
      setUploadProgress(tick);
      if (tick >= 100) {
        clearInterval(interval);
      }
    }, 150);

    setTimeout(async () => {
      try {
        const demoUrl = "https://firebasestorage.googleapis.com/v0/b/mock/o/demo_resume.pdf";
        
        // Write the demo dataset straight into Firestore
        await addDocument("resumes", {
          userId: user.uid,
          resumeUrl: demoUrl,
          fileName: "jane_doe_demo_resume.pdf",
          parsedResume: DEMO_RESUME_DATA,
        });

        setFile(new File([], "jane_doe_demo_resume.pdf"));
        setParsedData(DEMO_RESUME_DATA);
        setIsParsed(true);
      } catch {
        setErrorMsg("Failed to initialize demo template.");
      } finally {
        setIsUploading(false);
      }
    }, 800);
  };

  // Calculate scores and suggestion arrays
  const resumeScore = parsedData ? calculateResumeScore(parsedData) : 0;
  const suggestions = parsedData ? generateResumeSuggestions(parsedData) : [];

  if (initialLoading) {
    return (
      <DashboardShell>
        <div className="space-y-8 animate-pulse">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
            <div className="lg:col-span-5 space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Resume Diagnostic</h2>
          <p className="text-sm text-muted-foreground">Upload and parse your resume to check scores and extract technical skills.</p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold">
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: UPLOAD & PREVIEW */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-dashed border-2 hover:border-indigo-500/50 transition-colors duration-200">
              <CardContent className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                
                {isUploading ? (
                  <div className="w-full max-w-xs space-y-3">
                    <FileCode className="h-10 w-10 text-indigo-600 dark:text-indigo-400 mx-auto animate-bounce" />
                    <p className="text-sm font-semibold">Analyzing file structure...</p>
                    <Progress value={uploadProgress} />
                    <span className="text-xs text-muted-foreground">{uploadProgress}% complete</span>
                  </div>
                ) : file ? (
                  <div className="space-y-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 mx-auto">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{file.name || "Uploaded Resume"}</h4>
                      <p className="text-xs text-muted-foreground">
                        File active & parsed in database
                      </p>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFile(null);
                          setIsParsed(false);
                          setParsedData(null);
                        }}
                      >
                        Remove
                      </Button>
                      <label htmlFor="resume-reupload" className="cursor-pointer">
                        <Button asChild size="sm">
                          <span>Re-upload</span>
                        </Button>
                      </label>
                      <input
                        type="file"
                        id="resume-reupload"
                        className="hidden"
                        accept=".pdf,.docx"
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="h-12 w-12 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
                      <UploadCloud className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold">Drag & drop your resume file here</p>
                      <p className="text-xs text-muted-foreground">Supports PDF, DOCX formats (Max 5MB)</p>
                    </div>
                    
                    <div className="pt-2">
                      <input
                        type="file"
                        id="resume-file-input"
                        className="hidden"
                        accept=".pdf,.docx"
                        onChange={handleFileChange}
                      />
                      <label htmlFor="resume-file-input">
                        <Button asChild size="sm" className="cursor-pointer">
                          <span>Browse Files</span>
                        </Button>
                      </label>
                    </div>

                    <div className="pt-4 border-t border-border/60 w-full text-xs text-muted-foreground">
                      No resume ready?{" "}
                      <button 
                        onClick={triggerMockUpload}
                        className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        Use a demo resume template
                      </button>
                    </div>
                  </>
                )}

              </CardContent>
            </Card>

            {/* Live Extracted Preview */}
            {isParsed && parsedData && (
              <Card className="animate-in fade-in duration-300">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Extracted Resume Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 text-sm divide-y divide-border/40">
                  {/* Contacts Row */}
                  <div className="grid grid-cols-2 gap-4 pb-4">
                    <div>
                      <span className="text-xs text-muted-foreground block">Parsed Candidate</span>
                      <span className="font-semibold text-foreground text-base">{parsedData.name || "N/A"}</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Email ID</span>
                      <span className="font-semibold text-foreground">{parsedData.email || "N/A"}</span>
                    </div>
                    {parsedData.phone && (
                      <div>
                        <span className="text-xs text-muted-foreground block">Phone</span>
                        <span className="font-medium text-foreground">{parsedData.phone}</span>
                      </div>
                    )}
                    {parsedData.location && (
                      <div>
                        <span className="text-xs text-muted-foreground block">Location</span>
                        <span className="font-medium text-foreground">{parsedData.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Links Row */}
                  {(parsedData.linkedin || parsedData.github || parsedData.portfolio) && (
                    <div className="pt-4 pb-1">
                      <span className="text-xs text-muted-foreground block mb-2">Professional Links</span>
                      <div className="flex flex-wrap gap-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {parsedData.linkedin && (
                          <a href={parsedData.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            LinkedIn &rarr;
                          </a>
                        )}
                        {parsedData.github && (
                          <a href={parsedData.github} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            GitHub &rarr;
                          </a>
                        )}
                        {parsedData.portfolio && (
                          <a href={parsedData.portfolio} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            Portfolio Website &rarr;
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Summary */}
                  {parsedData.summary && (
                    <div className="pt-4">
                      <span className="text-xs text-muted-foreground block mb-1">Profile Summary</span>
                      <p className="text-xs leading-relaxed text-muted-foreground bg-muted/30 p-3 rounded-lg border border-border/30">
                        {parsedData.summary}
                      </p>
                    </div>
                  )}

                  {/* Experience */}
                  {parsedData.experience && parsedData.experience.length > 0 && (
                    <div className="pt-4 space-y-3">
                      <span className="text-xs text-muted-foreground block font-semibold">Work History</span>
                      <div className="space-y-3">
                        {parsedData.experience.map((exp, idx) => (
                          <div key={idx} className="border-l-2 border-indigo-500/20 pl-3">
                            <h5 className="font-bold text-foreground text-xs">{exp.role} &bull; {exp.company}</h5>
                            <span className="text-[10px] text-muted-foreground">{exp.duration}</span>
                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{exp.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Projects */}
                  {parsedData.projects && parsedData.projects.length > 0 && (
                    <div className="pt-4 space-y-3">
                      <span className="text-xs text-muted-foreground block font-semibold">Projects</span>
                      <div className="grid grid-cols-1 gap-3">
                        {parsedData.projects.map((proj, idx) => (
                          <div key={idx} className="bg-muted/10 p-3 rounded-lg border border-border/30 space-y-1">
                            <h5 className="font-bold text-foreground text-xs">{proj.title}</h5>
                            <p className="text-xs text-muted-foreground leading-relaxed">{proj.description}</p>
                            {proj.technologies && proj.technologies.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {proj.technologies.map((tech, tIdx) => (
                                  <Badge key={tIdx} variant="outline" className="text-[9px] px-1.5 py-0.5 leading-none">
                                    {tech}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {parsedData.education && parsedData.education.length > 0 && (
                    <div className="pt-4 space-y-2">
                      <span className="text-xs text-muted-foreground block font-semibold">Education</span>
                      <div className="space-y-2">
                        {parsedData.education.map((edu, idx) => (
                          <div key={idx} className="flex justify-between text-xs">
                            <div>
                              <p className="font-bold text-foreground">{edu.degree}</p>
                              <p className="text-muted-foreground text-[11px]">{edu.institution}</p>
                            </div>
                            <span className="text-muted-foreground font-semibold">{edu.year}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* RIGHT COLUMN: DIAGNOSTIC METRICS */}
          <div className="lg:col-span-5 space-y-6">
            {!isParsed || !parsedData ? (
              <Card className="bg-muted/20 border-dashed">
                <CardContent className="p-8 text-center text-muted-foreground space-y-2">
                  <FileText className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm font-semibold">Analysis Pending</p>
                  <p className="text-xs">Upload your resume to view ATS formatting score, parsed skills grid, and improvement tips.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                {/* Dynamic Score Card */}
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Resume Score</span>
                      <Badge
                        variant={resumeScore >= 80 ? "success" : resumeScore >= 60 ? "warning" : "destructive"}
                        className="text-[10px] py-0 px-2 flex items-center gap-0.5"
                      >
                        <TrendingUp className="h-3 w-3" />
                        <span>
                          {resumeScore >= 80 ? "High" : resumeScore >= 60 ? "Average" : "Low"} ({resumeScore}%)
                        </span>
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold tracking-tight">{resumeScore}/100</span>
                      <span className="text-xs text-muted-foreground">Competency rating</span>
                    </div>
                    <Progress value={resumeScore} />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {resumeScore >= 85
                        ? "Excellent formatting and section coverage! Your resume shows strong ATS alignment."
                        : resumeScore >= 65
                        ? "Your resume has average coverage. Addressing the checklist on the suggestions panel will raise your score."
                        : "Your resume is missing key structured sections. Expand your content details to improve your rating."}
                    </p>
                  </CardContent>
                </Card>

                {/* Extracted Skills Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Extracted Skills</CardTitle>
                    <CardDescription>Core competencies detected by parser</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground block mb-2">Technical Skills</span>
                      {parsedData.skills && parsedData.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {parsedData.skills.map((skill, sIdx) => (
                            <Badge key={sIdx} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground">No technical skills detected.</p>
                      )}
                    </div>
                    {parsedData.certifications && parsedData.certifications.length > 0 && (
                      <div>
                        <span className="text-xs font-semibold text-muted-foreground block mb-2">Certifications & Learning</span>
                        <div className="flex flex-wrap gap-2">
                          {parsedData.certifications.map((cert, cIdx) => (
                            <Badge key={cIdx} variant="outline">
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Suggestions Panel Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-indigo-500" />
                      <span>Actionable Improvements</span>
                    </CardTitle>
                    <CardDescription>Fix these to raise your score above 85%</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-border/60 text-xs">
                      {suggestions.map((sug) => (
                        <div key={sug.id} className="p-4 flex gap-3 items-start">
                          {sug.type === "warning" ? (
                            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className={`font-semibold text-foreground ${sug.type === "success" ? "line-through text-muted-foreground/60" : ""}`}>
                              {sug.title}
                            </p>
                            <p className={`text-muted-foreground mt-0.5 ${sug.type === "success" ? "text-muted-foreground/40" : ""}`}>
                              {sug.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardShell>
  );
}
