"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  FileCode,
  CornerDownRight,
  TrendingUp
} from "lucide-react";

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isParsed, setIsParsed] = useState(false);

  const simulateUpload = (fileName: string) => {
    setIsUploading(true);
    setUploadProgress(0);
    setIsParsed(false);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsUploading(false);
            setIsParsed(true);
          }, 400);
          return 100;
        }
        return prev + 10;
      });
    }, 80);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      simulateUpload(selectedFile.name);
    }
  };

  const triggerMockUpload = () => {
    setFile(new File(["resume"], "jane_doe_resume.pdf", { type: "application/pdf" }));
    simulateUpload("jane_doe_resume.pdf");
  };

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Resume Diagnostic</h2>
          <p className="text-sm text-muted-foreground">Upload and parse your resume to check scores and extract technical skills.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: UPLOAD & PREVIEW */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-dashed border-2 hover:border-indigo-500/50 transition-colors duration-200">
              <CardContent className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                
                {isUploading ? (
                  <div className="w-full max-w-xs space-y-3">
                    <FileCode className="h-10 w-10 text-indigo-600 dark:text-indigo-400 mx-auto animate-bounce" />
                    <p className="text-sm font-semibold">Parsing file structure...</p>
                    <Progress value={uploadProgress} />
                    <span className="text-xs text-muted-foreground">{uploadProgress}% uploaded</span>
                  </div>
                ) : file ? (
                  <div className="space-y-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 mx-auto">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{file.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB &bull; PDF format
                      </p>
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button variant="outline" size="sm" onClick={() => setFile(null)}>
                        Remove
                      </Button>
                      <Button size="sm" onClick={triggerMockUpload}>
                        Re-upload
                      </Button>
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
                        className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline bg-transparent border-0 p-0"
                      >
                        Use a demo resume template
                      </button>
                    </div>
                  </>
                )}

              </CardContent>
            </Card>

            {/* Simulated Live Preview */}
            {isParsed && (
              <Card className="animate-in fade-in duration-300">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                    Extracted Resume Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border/40">
                    <div>
                      <span className="text-xs text-muted-foreground block">Parsed Candidate</span>
                      <span className="font-semibold">Jane Doe</span>
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Email ID</span>
                      <span className="font-semibold">jane.doe@example.com</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block mb-1">Work History Summary</span>
                    <p className="text-xs leading-relaxed text-muted-foreground bg-muted/30 p-3 rounded-lg border border-border/30">
                      Product Engineer with 2+ years of experience designing scalable React dashboards, optimizing database queries, and integrating AI microservices. Skilled in UI development, Tailwind styling systems, and responsive viewport alignments.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* RIGHT COLUMN: DIAGNOSTIC METRICS */}
          <div className="lg:col-span-5 space-y-6">
            {!isParsed ? (
              <Card className="bg-muted/20 border-dashed">
                <CardContent className="p-8 text-center text-muted-foreground space-y-2">
                  <FileText className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm font-semibold">Analysis Pending</p>
                  <p className="text-xs">Upload your resume to view ATS formatting score, parsed skills grid, and improvement tips.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                {/* Score Card */}
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Resume Score</span>
                      <Badge variant="warning" className="text-[10px] py-0 px-2 flex items-center gap-0.5">
                        <TrendingUp className="h-3 w-3" />
                        <span>Average (74%)</span>
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold tracking-tight">74/100</span>
                      <span className="text-xs text-muted-foreground">Competency rating</span>
                    </div>
                    <Progress value={74} />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Your resume has high keyword visibility but lacks sufficient quantitative metrics in your project descriptions.
                    </p>
                  </CardContent>
                </Card>

                {/* Skills Taxonomy Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Extracted Skills</CardTitle>
                    <CardDescription>Core competencies detected by parser</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground block mb-2">Technical Skills</span>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary">React</Badge>
                        <Badge variant="secondary">Next.js</Badge>
                        <Badge variant="secondary">TypeScript</Badge>
                        <Badge variant="secondary">Tailwind CSS</Badge>
                        <Badge variant="secondary">REST APIs</Badge>
                        <Badge variant="secondary">Git</Badge>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-muted-foreground block mb-2">Soft Skills</span>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline">Communication</Badge>
                        <Badge variant="outline">Problem Solving</Badge>
                        <Badge variant="outline">Leadership</Badge>
                        <Badge variant="outline">Agile Methodologies</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Suggestion Panel Card */}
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
                      <div className="p-4 flex gap-3 items-start">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Add quantitative achievements</p>
                          <p className="text-muted-foreground mt-0.5">Quantify project metrics (e.g. &ldquo;Improved page speeds by 30%&rdquo; instead of &ldquo;Improved page speeds&rdquo;).</p>
                        </div>
                      </div>
                      <div className="p-4 flex gap-3 items-start">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Specify database details</p>
                          <p className="text-muted-foreground mt-0.5">Your experience mentions &ldquo;databases&rdquo; but doesn&apos;t specify SQL or NoSQL. Explicitly name PostgreSQL or MongoDB.</p>
                        </div>
                      </div>
                      <div className="p-4 flex gap-3 items-start">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-muted-foreground line-through">Contact Info Check</p>
                          <p className="text-muted-foreground/60 mt-0.5">Email address and LinkedIn profile links are correctly formatted and visible.</p>
                        </div>
                      </div>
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
