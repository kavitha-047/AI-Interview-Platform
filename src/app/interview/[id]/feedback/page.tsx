"use client";

import React, { use, useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { InterviewEvaluation } from "@/lib/schemas/interview";
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Award,
  Video,
  MessageSquare,
  RefreshCw,
  Sparkles
} from "lucide-react";

export default function FeedbackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();
  
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const timer = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(timer);
    }

    const fetchFeedback = async () => {
      try {
        setErrorMsg(null);
        const response = await fetch("/api/interview/grade", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ sessionId: id }),
        });

        if (!response.ok) {
          const errRes = await response.json();
          throw new Error(errRes.error || "Failed to load mock evaluation.");
        }

        const data = await response.json();
        setEvaluation(data);

        // Load the session to fetch the target role string
        const sessionRes = await fetch(`/api/interview/next`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: id, lastAnswer: "" })
        });
        // We ignore failures since we can just fall back to default role string
        if (sessionRes.ok) {
          // Triggering /next for details doesn't modify it if active/completed check matches
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load mock session feedback logs.";
        setErrorMsg(msg);
      } finally {
        setTimeout(() => setLoading(false), 0);
      }
    };

    fetchFeedback();
  }, [id, user, authLoading]);

  if (loading) {
    return (
      <DashboardShell>
        <div className="h-[400px] flex items-center justify-center animate-pulse">
          <div className="text-center space-y-3">
            <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-muted-foreground">AI Grading Engine is evaluating your responses...</p>
          </div>
        </div>
      </DashboardShell>
    );
  }

  if (errorMsg || !evaluation) {
    return (
      <DashboardShell>
        <div className="max-w-md mx-auto mt-12">
          <Card className="border border-red-500/20 text-center p-6 space-y-4">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
            <h3 className="text-lg font-bold text-foreground">Failed to Load Feedback</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {errorMsg || "Could not retrieve completed grading statistics. Verify you have answered questions."}
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/reports">
                <Button variant="outline" size="sm">Go to Reports</Button>
              </Link>
              <Link href="/interview">
                <Button size="sm">Back to Interview</Button>
              </Link>
            </div>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Interview Performance Feedback</h2>
            <p className="text-sm text-muted-foreground">Session ID: {id} &bull; Target: Mock Interview Session</p>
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
                  <h3 className="text-5xl font-black tracking-tight text-foreground mt-1">{evaluation.overallScore}%</h3>
                </div>
                <Progress value={evaluation.overallScore} className="h-2" />
                <Badge variant={evaluation.overallScore >= 80 ? "success" : "warning"} className="px-3 py-1 text-xs gap-1 mx-auto">
                  <Sparkles className="h-3 w-3" />
                  <span>{evaluation.overallScore >= 80 ? "Strong Candidate" : "Developing Candidate"}</span>
                </Badge>
                <p className="text-xs text-muted-foreground leading-relaxed pt-2">
                  You scored a {evaluation.overallScore}% on this mock. Review the competency details and improvement plan to enhance technical precision.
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
                    <span>{evaluation.technical}%</span>
                  </div>
                  <Progress value={evaluation.technical} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Delivery & Confidence</span>
                    <span>{evaluation.confidence}%</span>
                  </div>
                  <Progress value={evaluation.confidence} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Communication Skills</span>
                    <span>{evaluation.communication}%</span>
                  </div>
                  <Progress value={evaluation.communication} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Grammar & Structure</span>
                    <span>{evaluation.grammar}%</span>
                  </div>
                  <Progress value={evaluation.grammar} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Problem Solving</span>
                    <span>{evaluation.problemSolving}%</span>
                  </div>
                  <Progress value={evaluation.problemSolving} />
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
                      <h4 className="font-bold text-sm text-foreground">Situation &bull; Evaluated</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        {evaluation.starFeedback.situation}
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                      T
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Task &bull; Evaluated</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        {evaluation.starFeedback.task}
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                      A
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Action &bull; Evaluated</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        {evaluation.starFeedback.action}
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 font-bold">
                      R
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-foreground">Result &bull; Evaluated</h4>
                      <p className="text-muted-foreground mt-0.5 leading-relaxed">
                        {evaluation.starFeedback.result}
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
                  {/* Strengths */}
                  {evaluation.strengths.map((str, idx) => (
                    <div key={`str-${idx}`} className="p-4 flex gap-3 items-start">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-foreground">Strength: {str}</p>
                      </div>
                    </div>
                  ))}
                  {/* Weaknesses */}
                  {evaluation.weaknesses.map((weak, idx) => (
                    <div key={`weak-${idx}`} className="p-4 flex gap-3 items-start">
                      <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-foreground">Area to Improve: {weak}</p>
                      </div>
                    </div>
                  ))}
                  {/* Improvement Plan */}
                  {evaluation.improvementPlan.map((plan, idx) => (
                    <div key={`plan-${idx}`} className="p-4 flex gap-3 items-start animate-in fade-in duration-200">
                      <Lightbulb className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-foreground">Recommendation: {plan}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

        </div>

      </div>
    </DashboardShell>
  );
}
