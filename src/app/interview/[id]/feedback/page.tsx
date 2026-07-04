"use client";

import React, { use } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Award,
  Video,
  FileSearch,
  MessageSquare
} from "lucide-react";

export default function FeedbackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Interview Performance Feedback</h2>
            <p className="text-sm text-muted-foreground">Session ID: {id} &bull; Target: Senior Frontend Engineer</p>
          </div>
          <div className="flex gap-3">
            <Link href="/reports">
              <Button variant="outline">View All Reports</Button>
            </Link>
            <Link href="/interview">
              <Button className="gap-2">
                <Video className="h-4 w-4" />
                <span>Try Another Session</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* METRICS ROW (Score & Sub-scores) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: OVERALL SCORE SUMMARY */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="border border-indigo-500/20 shadow-md">
              <CardContent className="p-8 text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                  <Award className="h-8 w-8" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Overall Score</span>
                  <h3 className="text-5xl font-black tracking-tight text-foreground mt-1">82%</h3>
                </div>
                <Progress value={82} className="h-2" />
                <Badge variant="success" className="px-3 py-1 text-xs gap-1 mx-auto">
                  <Sparkles className="h-3 w-3" />
                  <span>Strong Candidate</span>
                </Badge>
                <p className="text-xs text-muted-foreground leading-relaxed pt-2">
                  You scored higher than 84% of candidates preparing for this role. Your communication is direct, though technical precision on optimization keywords can be improved.
                </p>
              </CardContent>
            </Card>

            {/* Sub-Scores Card */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Competency Breakdown</CardTitle>
                <CardDescription>Evaluation of specific mock dimensions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Technical Accuracy</span>
                    <span>78%</span>
                  </div>
                  <Progress value={78} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Delivery & Confidence</span>
                    <span>88%</span>
                  </div>
                  <Progress value={88} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Grammar & Structure</span>
                    <span>85%</span>
                  </div>
                  <Progress value={85} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Keyword Alignment</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT: STAR BREAKDOWN & RECOMMENDATIONS */}
          <div className="lg:col-span-8 space-y-6">
            {/* STAR Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-indigo-500" />
                  <span>STAR Methodology Check</span>
                </CardTitle>
                <CardDescription>We analyzed how you structured your answer descriptions</CardDescription>
              </CardHeader>
              <CardContent className="p-0 border-t border-border/40">
                <div className="divide-y divide-border/60 text-xs">
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                      S
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Situation &bull; Approved</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        You described the project background cleanly, indicating you were working on a dashboard experiencing lag under high data loads.
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                      T
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Task &bull; Approved</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        Your role was clear: refactor component loading routes, migrate styles to tailwind variables, and verify layout responsiveness.
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                      A
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Action &bull; Approved</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        You detailed specific tools like dynamic imports (lazy loading) and code-splitting packages to speed up initial layouts.
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 font-bold">
                      R
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Result &bull; Action Required</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        Your answer lacked quantitative evidence of improvement. Instead of saying &ldquo;it loaded faster,&rdquo; say &ldquo;it reduced JavaScript bundle weight by 45% and improved PageSpeed score from 68 to 92.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Improvement Plan */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-indigo-500" />
                  <span>Improvement Recommendations</span>
                </CardTitle>
                <CardDescription>Concrete edits to upgrade your response content</CardDescription>
              </CardHeader>
              <CardContent className="p-0 border-t border-border/40">
                <div className="divide-y divide-border/60 text-xs">
                  <div className="p-4 flex gap-3 items-start">
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Next.js Server Components hydration cost</p>
                      <p className="text-muted-foreground mt-0.5">
                        In Question 1, you missed stating that React Server Components do not ship hydration JavaScript to the client. Mentioning this directly raises your technical precision metric.
                      </p>
                    </div>
                  </div>
                  <div className="p-4 flex gap-3 items-start">
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-foreground">Virtual DOM Reconciliation terminology</p>
                      <p className="text-muted-foreground mt-0.5">
                        Use the phrase &ldquo;React fiber node tree diffing&rdquo; instead of general &ldquo;comparisons&rdquo; when describing virtual rendering reconciliations.
                      </p>
                    </div>
                  </div>
                  <div className="p-4 flex gap-3 items-start">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-muted-foreground line-through">Pacing & delivery speed</p>
                      <p className="text-muted-foreground/60 mt-0.5">
                        Your speaking pace was 135 words per minute. This falls exactly within the professional, easy-to-understand delivery speed.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>

      </div>
    </DashboardShell>
  );
}
