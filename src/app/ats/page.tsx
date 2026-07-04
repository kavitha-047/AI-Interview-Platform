"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input, Textarea } from "@/components/ui/input";
import {
  Target,
  Sparkles,
  Search,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  FileCheck,
  RefreshCw,
  Plus,
  TrendingUp
} from "lucide-react";

export default function AtsPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [isScanned, setIsScanned] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setIsScanning(true);
    setProgress(0);
    setIsScanned(false);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsScanning(false);
            setIsScanned(true);
          }, 300);
          return 100;
        }
        return prev + 20;
      });
    }, 100);
  };

  const loadSampleJob = () => {
    setJobDescription(
      "We are looking for a Senior Frontend Engineer proficient in React, Next.js (App Router), TypeScript, and Tailwind CSS. Experience with framer-motion animations, recharts data visualization, and CI/CD pipelines is a strong plus. You should have 3+ years of experience building modern web apps with responsive styles and clean typography."
    );
  };

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">ATS Optimization</h2>
          <p className="text-sm text-muted-foreground">Paste your target job description to match it against your uploaded resume.</p>
        </div>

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
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline bg-transparent border-0 cursor-pointer"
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
                    <Input placeholder="e.g. Senior Frontend Engineer" defaultValue="Senior Frontend Engineer" />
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
                    }}
                    disabled={isScanning}
                  >
                    Clear
                  </Button>
                  <Button type="submit" className="gap-2" disabled={isScanning || !jobDescription.trim()}>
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
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                {/* Overall Score */}
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">ATS Match Rate</span>
                      <Badge variant="warning" className="text-[10px] py-0 px-2 flex items-center gap-0.5">
                        <TrendingUp className="h-3 w-3" />
                        <span>Good (68%)</span>
                      </Badge>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold tracking-tight">68%</span>
                      <span className="text-xs text-muted-foreground">Target score is 80%+</span>
                    </div>
                    <Progress value={68} />
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Your resume has a 68% semantic match. We detected 4 key skills but found 3 major skill gaps that should be addressed.
                    </p>
                  </CardContent>
                </Card>

                {/* Keyword Analysis */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Keyword Matching Analysis</CardTitle>
                    <CardDescription>Target skills detected vs. missing skills</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 block mb-2 flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" /> Matched Skills (4)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="success" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/15 border-0">React</Badge>
                        <Badge variant="success" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/15 border-0">TypeScript</Badge>
                        <Badge variant="success" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/15 border-0">Tailwind CSS</Badge>
                        <Badge variant="success" className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 dark:bg-emerald-500/15 border-0">Responsive UI</Badge>
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-red-500 block mb-2 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> Missing Requirements (3)
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="destructive" className="bg-red-500/10 text-red-500 dark:bg-red-500/15 border-0">Next.js App Router</Badge>
                        <Badge variant="destructive" className="bg-red-500/10 text-red-500 dark:bg-red-500/15 border-0">framer-motion</Badge>
                        <Badge variant="destructive" className="bg-red-500/10 text-red-500 dark:bg-red-500/15 border-0">CI/CD pipelines</Badge>
                      </div>
                    </div>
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
                      <div className="p-4 flex gap-3 items-start">
                        <Plus className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Integrate App Router details</p>
                          <p className="text-muted-foreground mt-0.5">Your resume mentions &ldquo;Next.js&rdquo; generically. Rewrite experiences to explicitly mention &ldquo;Next.js App Router&rdquo;.</p>
                        </div>
                      </div>
                      <div className="p-4 flex gap-3 items-start">
                        <Plus className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Mention micro-interactions or motion tools</p>
                          <p className="text-muted-foreground mt-0.5">Add a bullet point under your projects referencing your animation skills: e.g. &ldquo;implemented fluid UI transitions using framer-motion.&rdquo;</p>
                        </div>
                      </div>
                      <div className="p-4 flex gap-3 items-start">
                        <Plus className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-foreground">Reference deployment workflows</p>
                          <p className="text-muted-foreground mt-0.5">Add a brief note in your skills profile or experiences about setting up automated tests and pipelines: e.g. &ldquo;configured CI/CD deployment flows via GitHub Actions.&rdquo;</p>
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
