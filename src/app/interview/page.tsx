"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { handleAppError } from "@/lib/utils/error-handler";
import { Textarea } from "@/components/ui/input";
import { queryDocuments, getDocument, updateDocument } from "@/lib/firebase/firestore";
import { where } from "firebase/firestore";
import {
  Mic,
  Video,
  Clock,
  AlertTriangle,
  ArrowRight,
  ChevronRight,
  BookOpen,
  RefreshCw
} from "lucide-react";

function InterviewPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  
  const resumeSessionId = searchParams.get("sessionId");

  // Setup form states
  const [selectedRole, setSelectedRole] = useState("frontend");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [experience, setExperience] = useState("mid");

  // Active round states
  const [step, setStep] = useState<"setup" | "active" | "confirm-exit">("setup");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isListening, setIsListening] = useState(false);
  
  // Validation and initialization states
  const [latestResumeId, setLatestResumeId] = useState<string | null>(null);
  const [checkingResume, setCheckingResume] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loadingAction, setLoadingAction] = useState(false);

  // 1. Check if user has uploaded a parsed resume on mount
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const timer = setTimeout(() => setCheckingResume(false), 0);
      return () => clearTimeout(timer);
    }

    const checkResume = async () => {
      try {
        const { data, error } = await queryDocuments(
          "resumes",
          where("userId", "==", user.uid)
        );

        if (!error && data && data.length > 0) {
          // Sort descending to get the latest uploaded resume
          const sorted = [...data].sort((a, b) => {
            const timeA = a.createdAt?.seconds || 0;
            const timeB = b.createdAt?.seconds || 0;
            return timeB - timeA;
          });
          setLatestResumeId(sorted[0].id);
        }
      } catch (e) {
        console.error("Failed to fetch resume:", e);
      } finally {
        setTimeout(() => setCheckingResume(false), 0);
      }
    };

    checkResume();
  }, [user, authLoading]);

  // 2. Resume interrupted session if sessionId exists in query string
  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    if (!resumeSessionId) return;

    const resumeSession = async () => {
      setLoadingAction(true);
      setErrorMsg(null);
      try {
        const { data: session, error } = await getDocument("interviewSessions", resumeSessionId);
        
        if (error || !session) {
          setErrorMsg("Could not find the requested interview session.");
          return;
        }

        if (session.userId !== user.uid) {
          setErrorMsg("You do not have permission to access this session.");
          return;
        }

        if (session.status !== "active") {
          // Re-route to feedback if already completed
          router.push(`/interview/${resumeSessionId}/feedback`);
          return;
        }

        // Resume state indices
        setSessionId(resumeSessionId);
        setSelectedRole(session.role);
        setDifficulty(session.difficulty);
        setExperience(session.experience);
        setQuestions(session.questions || []);
        
        // currentQuestion is 1-indexed, so index in array is currentQuestion - 1
        const activeIndex = (session.currentQuestion || 1) - 1;
        setCurrentQuestionIndex(activeIndex);
        setTimer(session.duration || 0);
        setStep("active");
      } catch (e) {
        console.error("Error resuming session:", e);
        const parsedErr = handleAppError(e);
        setErrorMsg(parsedErr.friendlyMessage);
      } finally {
        setLoadingAction(false);
      }
    };

    resumeSession();
  }, [resumeSessionId, user, authLoading, router]);

  // 3. Active timer tracking
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "active") {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Start dynamic session call
  const handleStart = async () => {
    if (!user || !latestResumeId) return;
    setLoadingAction(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/interview/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: selectedRole,
          difficulty,
          experience,
          resumeId: latestResumeId,
        }),
      });

      if (!response.ok) {
        const errRes = await response.json();
        throw new Error(errRes.error || "Failed to start interview.");
      }

      const sessionData = await response.json();
      setSessionId(sessionData.sessionId);
      setQuestions(sessionData.questions);
      setCurrentQuestionIndex(0);
      setAnswer("");
      setShowHint(false);
      setTimer(0);
      setStep("active");
    } catch (err) {
      const parsedErr = handleAppError(err);
      setErrorMsg(parsedErr.friendlyMessage);
    } finally {
      setLoadingAction(false);
    }
  };

  // Submit response and trigger next adaptive question
  const handleNext = async () => {
    if (!sessionId || !answer.trim()) return;
    setLoadingAction(true);
    setErrorMsg(null);

    const questionNum = currentQuestionIndex + 1;
    const currentQuestionText = questions[currentQuestionIndex];

    try {
      // 1. Submit answer log
      const submitResponse = await fetch("/api/interview/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          questionNumber: questionNum,
          question: currentQuestionText,
          answer,
          duration: timer,
        }),
      });

      if (!submitResponse.ok) {
        const errData = await submitResponse.json();
        throw new Error(errData.error || "Failed to submit your response.");
      }

      // If it's the 10th question, complete the interview
      if (questionNum >= 10) {
        // Mark session as completed in Firestore
        const completeResult = await updateDocument("interviewSessions", sessionId, {
          status: "completed",
        });

        if (completeResult.error) {
          console.error("Failed to complete interview session:", completeResult.error);
        }

        router.push(`/interview/${sessionId}/feedback`);
        return;
      }

      // 2. Fetch adapted next question
      const nextResponse = await fetch("/api/interview/next", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId,
          lastAnswer: answer,
        }),
      });

      if (!nextResponse.ok) {
        const errData = await nextResponse.json();
        throw new Error(errData.error || "Failed to generate next question.");
      }

      const nextData = await nextResponse.json();
      
      if (nextData.completed) {
        router.push(`/interview/${sessionId}/feedback`);
        return;
      }

      // Update question array index and move forward
      const updatedQuestions = [...questions];
      updatedQuestions[currentQuestionIndex + 1] = nextData.question;
      
      setQuestions(updatedQuestions);
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAnswer("");
      setShowHint(false);
    } catch (err) {
      const parsedErr = handleAppError(err);
      setErrorMsg(parsedErr.friendlyMessage);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleMockDictation = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      const dictationSample = selectedRole === "behavioral"
        ? "In my past role, I resolved a technical conflict regarding database schema migration by presenting query performance benchmark results. This built alignment and helped us ship the release on schedule."
        : selectedRole === "backend"
        ? "To scale server throughput, I configured a Redis cache layer for read-heavy endpoints and structured database indexing rules. This cut down CPU utilization rates on the main database by 40%."
        : "React Server Components render entirely on the server, which minimizes JavaScript hydration bundles in the browser. I use Client Components only when browser hooks like useState or click listeners are needed.";
      
      setAnswer((prev) => prev + (prev ? " " : "") + dictationSample);
    }, 1800);
  };

  // Generate hints dynamically based on target role
  const getDynamicHint = () => {
    if (selectedRole === "behavioral") {
      return "Structure your response using the STAR method: situation details, task constraints, actions you personally took, and the final quantitatives results.";
    }
    if (selectedRole === "backend") {
      return "Discuss scale implications, time/space complexity, data integrity constraints, or caching layers. State names of specific DBs (e.g. Postgres or Redis).";
    }
    return "Mention component render lifecycles, bundle hydration costs, CSS architectures, viewport responsiveness, or specific hooks like useEffect.";
  };

  const currentQuestionText = questions[currentQuestionIndex] || "Initializing question...";
  const progressPercentage = ((currentQuestionIndex + 1) / 10) * 100;

  if (checkingResume) {
    return (
      <DashboardShell>
        <div className="space-y-8 animate-pulse max-w-4xl mx-auto">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-[200px] w-full" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
        
        {/* Warning Banner if user has not uploaded a resume yet */}
        {!latestResumeId && step === "setup" && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-semibold">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
              <span>You must upload your resume in the diagnostics dashboard before starting a mock interview.</span>
            </div>
            <a href="/resume" className="text-indigo-600 dark:text-indigo-400 hover:underline shrink-0">
              Go to Resume Diagnostic &rarr;
            </a>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold">
            <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* SETUP SCREEN */}
        {step === "setup" && (
          <Card className="border border-border shadow-xl">
            <CardHeader className="text-center space-y-2 pb-6 border-b border-border/40">
              <div className="h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <Video className="h-6 w-6" />
              </div>
              <CardTitle className="text-2xl font-extrabold tracking-tight">AI Mock Interview Session</CardTitle>
              <CardDescription>
                Simulate a real technical or behavioral round. Answer questions under time pressure.
              </CardDescription>
            </CardHeader>
            <CardContent className="py-8 space-y-6">
              {/* Target Category */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Select Target Category
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    onClick={() => !loadingAction && setSelectedRole("frontend")}
                    className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 flex flex-col justify-between h-28 ${
                      selectedRole === "frontend"
                        ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary"
                        : "border-border hover:border-muted-foreground/30 hover:bg-muted/10"
                    } ${loadingAction ? "pointer-events-none opacity-50" : ""}`}
                  >
                    <span className="font-bold text-sm text-foreground">Frontend Engineering</span>
                    <span className="text-xs text-muted-foreground">React, Next.js, CSS architecture, performance.</span>
                  </div>
                  <div
                    onClick={() => !loadingAction && setSelectedRole("backend")}
                    className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 flex flex-col justify-between h-28 ${
                      selectedRole === "backend"
                        ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary"
                        : "border-border hover:border-muted-foreground/30 hover:bg-muted/10"
                    } ${loadingAction ? "pointer-events-none opacity-50" : ""}`}
                  >
                    <span className="font-bold text-sm text-foreground">Backend & APIs</span>
                    <span className="text-xs text-muted-foreground">SQL schemas, scaling servers, system architectures.</span>
                  </div>
                  <div
                    onClick={() => !loadingAction && setSelectedRole("behavioral")}
                    className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 flex flex-col justify-between h-28 ${
                      selectedRole === "behavioral"
                        ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary"
                        : "border-border hover:border-muted-foreground/30 hover:bg-muted/10"
                    } ${loadingAction ? "pointer-events-none opacity-50" : ""}`}
                  >
                    <span className="font-bold text-sm text-foreground">STAR Behavioral</span>
                    <span className="text-xs text-muted-foreground">Conflict resolution, project leadership, goals achievement.</span>
                  </div>
                </div>
              </div>

              {/* Difficulty & Experience Dropdowns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                    Difficulty Level
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as "easy" | "medium" | "hard")}
                    disabled={loadingAction}
                    className="w-full bg-background border border-border text-sm rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
                  >
                    <option value="easy">Easy (Fundamentals check)</option>
                    <option value="medium">Medium (Standard engineering scope)</option>
                    <option value="hard">Hard (Advanced architecture deep-dive)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                    Experience Level
                  </label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    disabled={loadingAction}
                    className="w-full bg-background border border-border text-sm rounded-lg px-3 py-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
                  >
                    <option value="junior">Junior (Under 2 years)</option>
                    <option value="mid">Mid-Level (2 to 5 years)</option>
                    <option value="senior">Senior Developer (5+ years)</option>
                  </select>
                </div>
              </div>

              <div className="rounded-lg bg-muted/60 p-4 border border-border/30 flex items-start gap-3">
                <Clock className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="text-xs text-muted-foreground leading-relaxed">
                  <p className="font-semibold text-foreground mb-1">Session Protocol:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>10 customized questions will be generated adaptively based on your answers.</li>
                    <li>We will record your answer details and elapsed time.</li>
                    <li>You can close the page at any point; active rounds can be resumed from the reports hub.</li>
                  </ul>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border/40 pt-6">
              <Button
                onClick={handleStart}
                disabled={!latestResumeId || loadingAction}
                className="w-full max-w-sm gap-2"
              >
                {loadingAction ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Generating Questions...</span>
                  </>
                ) : (
                  <>
                    <span>Start Mock Session</span>
                    <ChevronRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* ACTIVE SESSION SCREEN */}
        {step === "active" && (
          <div className="space-y-6">
            {/* Header progress info */}
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="text-foreground">Question {currentQuestionIndex + 1} of 10</span>
                <span>&bull;</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {formatTime(timer)}
                </span>
              </div>
              <Badge variant="outline" className="uppercase font-bold tracking-wider">{selectedRole} / {difficulty} Round</Badge>
            </div>
            <Progress value={progressPercentage} className="h-2" />

            <Card className="border border-border/80 shadow-lg">
              <CardContent className="p-8 space-y-6">
                {/* Question Box */}
                <div className="space-y-2">
                  <h3 className="text-xl font-bold tracking-tight text-foreground leading-snug">
                    {currentQuestionText}
                  </h3>
                </div>

                {/* Answer Area */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-muted-foreground">Your Answer</label>
                    <button
                      onClick={handleMockDictation}
                      disabled={isListening || loadingAction}
                      className={`text-xs font-semibold flex items-center gap-1 py-1 px-2.5 rounded-full border transition-all duration-200 cursor-pointer ${
                        isListening
                          ? "bg-red-500/10 text-red-500 border-red-500/20 animate-pulse"
                          : "bg-muted text-muted-foreground border-border hover:bg-neutral-200 dark:hover:bg-neutral-800"
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" />
                      <span>{isListening ? "Listening..." : "Mock Voice Dictation"}</span>
                    </button>
                  </div>
                  <Textarea
                    placeholder="Type your detailed response here..."
                    rows={8}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    className="resize-none"
                    disabled={loadingAction}
                  />
                </div>

                {/* Hint Panel */}
                <div>
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline bg-transparent border-0 cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{showHint ? "Hide Recommendation Hint" : "Reveal Recommendation Hint"}</span>
                  </button>
                  {showHint && (
                    <div className="mt-3 text-xs leading-relaxed text-muted-foreground bg-indigo-500/5 dark:bg-indigo-400/5 p-4 rounded-lg border border-indigo-500/10 animate-in fade-in duration-300">
                      {getDynamicHint()}
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t border-border/40 pt-4">
                <Button
                  variant="ghost"
                  className="text-red-500 hover:bg-red-500/10"
                  onClick={() => setStep("confirm-exit")}
                  disabled={loadingAction}
                >
                  Exit Session
                </Button>
                <Button onClick={handleNext} disabled={!answer.trim() || loadingAction} className="gap-1">
                  {loadingAction ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>{currentQuestionIndex < 9 ? "Submit Answer" : "Submit Interview"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}

        {/* EXIT CONFIRMATION MODAL STATE */}
        {step === "confirm-exit" && (
          <Card className="border border-red-500/20 shadow-xl bg-card">
            <CardHeader className="text-center pb-4 border-b border-border/40">
              <div className="h-12 w-12 rounded-full bg-red-100 dark:bg-red-950 text-red-500 flex items-center justify-center mx-auto">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <CardTitle className="text-xl font-bold tracking-tight mt-2 text-foreground">Exit Prep Round?</CardTitle>
              <CardDescription>
                You can resume this mock session anytime from the Reports & History log.
              </CardDescription>
            </CardHeader>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Do you want to exit? Your answers so far have been securely saved.
            </CardContent>
            <CardFooter className="flex gap-4 justify-center">
              <Button variant="outline" className="w-32" onClick={() => setStep("active")}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="w-32 bg-red-600 hover:bg-red-700 text-white"
                onClick={async () => {
                  // Save elapsed duration before returning to setup
                  if (sessionId) {
                    await updateDocument("interviewSessions", sessionId, {
                      duration: timer
                    });
                  }
                  setStep("setup");
                  setSessionId(null);
                  setQuestions([]);
                  setAnswer("");
                  router.push("/interview");
                }}
              >
                Yes, Exit
              </Button>
            </CardFooter>
          </Card>
        )}

      </div>
    </DashboardShell>
  );
}

export default function InterviewPage() {
  return (
    <Suspense fallback={
      <DashboardShell>
        <div className="h-[400px] flex items-center justify-center animate-pulse">
          <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
        </div>
      </DashboardShell>
    }>
      <InterviewPageContent />
    </Suspense>
  );
}
