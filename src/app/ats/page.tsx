"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { handleAppError } from "@/lib/utils/error-handler";
import { Input, Textarea } from "@/components/ui/input";
import { queryDocuments, getDocument } from "@/lib/firebase/firestore";
import { where } from "firebase/firestore";
import { type AtsAnalysis } from "@/lib/schemas/ats";
import {
  Target,
  Search,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  RefreshCw,
  Plus,
  TrendingUp,
  AlertCircle
} from "lucide-react";

function AtsPageContent() {
  const { user, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const reportId = searchParams.get("id");

  const [jobTitle, setJobTitle] = useState("Senior Frontend Engineer");
  const [jobDescription, setJobDescription] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [isScanned, setIsScanned] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestResumeId, setLatestResumeId] = useState<string | null>(null);
  const [checkingResume, setCheckingResume] = useState(true);
  const [analysisResult, setAnalysisResult] = useState<AtsAnalysis | null>(null);

  // 1. Load active resume details on mount
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const timer = setTimeout(() => setCheckingResume(false), 0);
      return () => clearTimeout(timer);
    }

    const checkResumeExists = async () => {
      try {
        const { data, error } = await queryDocuments(
          "resumes",
          where("userId", "==", user.uid)
        );

        if (!error && data && data.length > 0) {
          // Sort descending to get the latest
          const sorted = [...data].sort((a, b) => {
            const timeA = a.createdAt?.seconds || 0;
            const timeB = b.createdAt?.seconds || 0;
            return timeB - timeA;
          });
          setLatestResumeId(sorted[0].id);
        }
      } catch (e) {
        console.error("Failed to query user resume document:", e);
      } finally {
        setTimeout(() => setCheckingResume(false), 0);
      }
    };

    checkResumeExists();
  }, [user, authLoading]);

  // 2. Load historical report if ID exists in URL query string
  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    if (!reportId) return;

    const loadPastReport = async () => {
      setIsScanning(true);
      setErrorMsg(null);
      try {
        const { data, error } = await getDocument("atsReports", reportId);
        if (error || !data) {
          setErrorMsg("Failed to load historical scan report.");
          return;
        }
        if (data.userId !== user.uid) {
          setErrorMsg("Access denied. You do not own this report.");
          return;
        }

        setJobTitle(data.jobTitle || "");
        setJobDescription(data.jobDescription || "");
        setAnalysisResult(data.analysis);
        setIsScanned(true);
      } catch (e) {
        console.error("Failed to fetch past ATS report:", e);
        setErrorMsg("Error loading past report.");
      } finally {
        setIsScanning(false);
      }
    };

    loadPastReport();
  }, [reportId, user, authLoading]);

  // Run ATS compatibility scan
  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim() || !latestResumeId) return;

    setIsScanning(true);
    setProgress(0);
    setIsScanned(false);
    setErrorMsg(null);

    // Mock progress ticks for client-side loading visualizer
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 15;
      });
    }, 150);

    try {
      const response = await fetch("/api/ats/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: latestResumeId,
          jobTitle,
          jobDescription,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to scan compatibility.");
      }

      const report: AtsAnalysis = await response.json();
      
      setProgress(100);
      clearInterval(interval);
      
      // Delay response rendering slightly to align with transition
      setTimeout(() => {
        setAnalysisResult(report);
        setIsScanning(false);
        setIsScanned(true);
      }, 300);
    } catch (err) {
      clearInterval(interval);
      const parsedErr = handleAppError(err);
      setErrorMsg(parsedErr.friendlyMessage);
      setIsScanning(false);
    }
  };

  const loadSampleJob = () => {
    setJobDescription(
      "We are looking for a Senior Frontend Engineer proficient in React, Next.js (App Router), TypeScript, and Tailwind CSS. Experience with framer-motion animations, recharts data visualization, and CI/CD pipelines is a strong plus. You should have 3+ years of experience building modern web apps with responsive styles and clean typography."
    );
  };

  if (checkingResume) {
    return (
      <DashboardShell>
        <div className="space-y-8 animate-pulse">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
            <div className="lg:col-span-6 space-y-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-64 w-full" />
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
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">ATS Optimization</h2>
          <p className="text-sm text-muted-foreground">Paste your target job description to match it against your uploaded resume.</p>
        </div>

        {/* Warning Banner if user has not uploaded a resume yet */}
        {!latestResumeId && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              <span>You must upload your resume in the diagnostics dashboard before check compatibility scan.</span>
            </div>
            <a href="/resume" className="text-indigo-600 dark:text-indigo-400 hover:underline shrink-0">
              Go to Resume Diagnostic &rarr;
            </a>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: JOB DESCRIPTION INPUT */}
          <div className="lg:col-span-6 space-y-6">
            <Card>
              <form onSubmit={handleScan}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Target Job Details</CardTitle>
                    <button
                      type="button"
                      onClick={loadSampleJob}
                      disabled={!latestResumeId || isScanning}
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline bg-transparent border-0 cursor-pointer disabled:opacity-50"
                    >
                      Use Sample Job Post
                    </button>
                  </div>
                  <CardDescription>
                    Paste the full requirements of the role you want to scan for keyword compliance
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      Role / Position Title
                    </label>
                    <Input
                      placeholder="e.g. Senior Frontend Engineer"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      disabled={!latestResumeId || isScanning}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      Job Description Text
                    </label>
                    <Textarea
                      placeholder="Paste the job description text..."
                      rows={10}
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="resize-none"
                      disabled={!latestResumeId || isScanning}
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between border-t border-border/40 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setJobDescription("");
                      setIsScanned(false);
                      setAnalysisResult(null);
                    }}
                    disabled={isScanning}
                  >
                    Clear
                  </Button>
                  <Button type="submit" className="gap-2" disabled={isScanning || !jobDescription.trim() || !latestResumeId}>
                    {isScanning ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Scanning ({progress}%)</span>
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        <span>Check Compatibility</span>
                      </>
                    )}
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </div>

          {/* RIGHT: MATCH DIAGNOSTIC */}
          <div className="lg:col-span-6 space-y-6">
            {!isScanned && !isScanning ? (
              <Card className="bg-muted/20 border-dashed h-[480px] flex items-center justify-center">
                <CardContent className="text-center text-muted-foreground space-y-2 max-w-sm">
                  <Target className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
                  <p className="text-sm font-semibold">Diagnostic Output Pending</p>
                  <p className="text-xs">
                    Paste a job description on the left and run compatibility check to generate your ATS score, matched keyphrases, and optimization checklist.
                  </p>
                </CardContent>
              </Card>
            ) : isScanning ? (
              <Card className="h-[480px] flex items-center justify-center animate-pulse">
                <CardContent className="text-center space-y-3">
                  <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mx-auto" />
                  <p className="text-sm font-semibold">Running ATS Matcher...</p>
                  <p className="text-xs text-muted-foreground">Checking semantical alignments and keyword counts</p>
                </CardContent>
              </Card>
            ) : analysisResult ? (
              <div className="space-y-6 animate-in fade-in duration-500">
                {/* Overall Score */}
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">ATS Match Rate</span>
                      <Badge
                        variant={analysisResult.score >= 80 ? "success" : analysisResult.score >= 60 ? "warning" : "destructive"}
                        className="text-[10px] py-0 px-2 flex items-center gap-0.5"
                      >
                        <TrendingUp className="h-3 w-3" />
                        <span>
                          {analysisResult.score >= 80 ? "Good" : analysisResult.score >= 60 ? "Average" : "Low"} ({analysisResult.score}%)
                        </span>
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold tracking-tight">{analysisResult.score}%</span>
                      <span className="text-xs text-muted-foreground">Target score is 80%+</span>
                    </div>
                    <Progress value={analysisResult.score} />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Your resume has a {analysisResult.score}% semantic match. We detected {analysisResult.matchingSkills?.length || 0} key matching skills but found {analysisResult.missingSkills?.length || 0} skill gaps that should be addressed.
                    </p>
                  </CardContent>
                </Card>

                {/* Keyword Analysis */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Keyword Matching Analysis</CardTitle>
                    <CardDescription>Target skills detected vs. missing skills</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 block mb-2 flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" /> Matched Skills ({analysisResult.matchingSkills?.length || 0})
                      </span>
                      {analysisResult.matchingSkills && analysisResult.matchingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.matchingSkills.map((skill, idx) => (
                            <Badge key={idx} variant="success" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/15 border-0">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">No matching skills detected.</span>
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-red-500 block mb-2 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> Missing Requirements ({analysisResult.missingSkills?.length || 0})
                      </span>
                      {analysisResult.missingSkills && analysisResult.missingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {analysisResult.missingSkills.map((skill, idx) => (
                            <Badge key={idx} variant="destructive" className="bg-red-500/10 text-red-500 dark:bg-red-500/15 border-0">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-emerald-600 italic">Excellent! No missing key skills detected.</span>
                      )}
                    </div>

                    {/* Strengths bullet list */}
                    {analysisResult.strengths && analysisResult.strengths.length > 0 && (
                      <div className="border-t border-border/40 pt-4">
                        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 block mb-2">Key Strengths</span>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                          {analysisResult.strengths.map((str, idx) => (
                            <li key={idx}>{str}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Weaknesses bullet list */}
                    {analysisResult.weaknesses && analysisResult.weaknesses.length > 0 && (
                      <div className="border-t border-border/40 pt-4">
                        <span className="text-xs font-semibold text-amber-600 block mb-2">Identified Gaps</span>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                          {analysisResult.weaknesses.map((weak, idx) => (
                            <li key={idx}>{weak}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Recommendations */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-indigo-500" />
                      <span>Resume Correction Checklist</span>
                    </CardTitle>
                    <CardDescription>Tailor your resume content using these suggestions</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-border/60 text-xs">
                      {analysisResult.recommendations && analysisResult.recommendations.length > 0 ? (
                        analysisResult.recommendations.map((rec, idx) => (
                          <div key={idx} className="p-4 flex gap-3 items-start">
                            <Plus className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-semibold text-foreground">{rec.title}</p>
                              <p className="text-muted-foreground mt-0.5">{rec.description}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-muted-foreground">
                          Your resume is fully tailored to this job posting. No corrections required!
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export default function AtsPage() {
  return (
    <Suspense fallback={
      <DashboardShell>
        <div className="h-[400px] flex items-center justify-center animate-pulse">
          <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
        </div>
      </DashboardShell>
    }>
      <AtsPageContent />
    </Suspense>
  );
}
