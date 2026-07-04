"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/input";
import {
  Mic,
  Video,
  Clock,
  HelpCircle,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ChevronRight,
  BookOpen
} from "lucide-react";

// Mock Questions for Frontend Round
const mockQuestions = [
  {
    id: 1,
    text: "Can you explain how Next.js Server Components differ from Client Components and when you should use each?",
    hint: "Think about hydration costs, where data fetching happens, and direct database access. Use Client Components when utilizing React state hooks (useState, useEffect) or browser-specific API tools."
  },
  {
    id: 2,
    text: "Describe the reconciliation process in React and how the Virtual DOM works.",
    hint: "Discuss diffing algorithms, O(n) complexity heuristics, elements key attributes, and render commits."
  },
  {
    id: 3,
    text: "How do you optimize loading speeds and image renderings in a modern Tailwind application?",
    hint: "Mention Next/Image lazy loading, priority flags, layout shifts, postcss compiling, and viewport size responsive designs."
  }
];

export default function InterviewPage() {
  const router = useRouter();
  const [step, setStep] = useState<"setup" | "active" | "confirm-exit">("setup");
  const [selectedRole, setSelectedRole] = useState("frontend");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isListening, setIsListening] = useState(false);

  // Active round timer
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

  const handleStart = () => {
    setStep("active");
    setCurrentQuestionIndex(0);
    setAnswer("");
    setShowHint(false);
    setTimer(0);
  };

  const handleNext = () => {
    if (currentQuestionIndex < mockQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setAnswer("");
      setShowHint(false);
    } else {
      // Mock submit and redirect to mock feedback id: int-101
      router.push("/interview/int-101/feedback");
    }
  };

  const handleMockDictation = () => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setAnswer(
        (prev) =>
          prev +
          (prev ? " " : "") +
          "Next.js Server Components compile on the server, which cuts down browser bundle sizes. Client Components should be declared with the 'use client' directive for hooks and interactive event listeners."
      );
    }, 2000);
  };

  const currentQuestion = mockQuestions[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex + 1) / mockQuestions.length) * 100;

  return (
    <DashboardShell>
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
        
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
              <div className="space-y-3">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                  Select Target Category
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    onClick={() => setSelectedRole("frontend")}
                    className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 flex flex-col justify-between h-28 ${
                      selectedRole === "frontend"
                        ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary"
                        : "border-border hover:border-muted-foreground/30 hover:bg-muted/10"
                    }`}
                  >
                    <span className="font-bold text-sm text-foreground">Frontend Engineering</span>
                    <span className="text-xs text-muted-foreground">React, Next.js, CSS architecture, performance.</span>
                  </div>
                  <div
                    onClick={() => setSelectedRole("backend")}
                    className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 flex flex-col justify-between h-28 ${
                      selectedRole === "backend"
                        ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary"
                        : "border-border hover:border-muted-foreground/30 hover:bg-muted/10"
                    }`}
                  >
                    <span className="font-bold text-sm text-foreground">Backend & APIs</span>
                    <span className="text-xs text-muted-foreground">SQL schemas, scaling servers, system architectures.</span>
                  </div>
                  <div
                    onClick={() => setSelectedRole("behavioral")}
                    className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 flex flex-col justify-between h-28 ${
                      selectedRole === "behavioral"
                        ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary"
                        : "border-border hover:border-muted-foreground/30 hover:bg-muted/10"
                    }`}
                  >
                    <span className="font-bold text-sm text-foreground">STAR Behavioral</span>
                    <span className="text-xs text-muted-foreground">Conflict resolution, project leadership, goals achievement.</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-muted/60 p-4 border border-border/30 flex items-start gap-3">
                <Clock className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="text-xs text-muted-foreground leading-relaxed">
                  <p className="font-semibold text-foreground mb-1">Session Protocol:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>3 customized questions will be generated sequentially.</li>
                    <li>We will record your answer lengths and time elapsed.</li>
                    <li>Complete STAR breakdowns will be shown in the report dashboard immediately after.</li>
                  </ul>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border/40 pt-6">
              <Button onClick={handleStart} className="w-full max-w-sm gap-2">
                <span>Start Mock Session</span>
                <ChevronRight className="h-4 w-4" />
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
                <span className="text-foreground">Question {currentQuestion.id} of {mockQuestions.length}</span>
                <span>&bull;</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {formatTime(timer)}
                </span>
              </div>
              <Badge variant="outline" className="uppercase font-bold tracking-wider">{selectedRole} Prep</Badge>
            </div>
            <Progress value={progressPercentage} className="h-2" />

            <Card className="border border-border/80 shadow-lg">
              <CardContent className="p-8 space-y-6">
                {/* Question Box */}
                <div className="space-y-2">
                  <h3 className="text-xl font-bold tracking-tight text-foreground">
                    {currentQuestion.text}
                  </h3>
                </div>

                {/* Answer Area */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-muted-foreground">Your Answer</label>
                    <button
                      onClick={handleMockDictation}
                      disabled={isListening}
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
                      {currentQuestion.hint}
                    </div>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t border-border/40 pt-4">
                <Button variant="ghost" className="text-red-500 hover:bg-red-500/10" onClick={() => setStep("confirm-exit")}>
                  Exit Session
                </Button>
                <Button onClick={handleNext} disabled={!answer.trim()} className="gap-1">
                  <span>{currentQuestionIndex < mockQuestions.length - 1 ? "Submit Answer" : "Submit Interview"}</span>
                  <ArrowRight className="h-4 w-4" />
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
                If you exit now, your current answers and timer progress will be discarded.
              </CardDescription>
            </CardHeader>
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              Are you sure you want to terminate this mock session? You will not receive grading feedback.
            </CardContent>
            <CardFooter className="flex gap-4 justify-center">
              <Button variant="outline" className="w-32" onClick={() => setStep("active")}>
                Cancel
              </Button>
              <Button variant="primary" className="w-32 bg-red-600 hover:bg-red-700 text-white" onClick={() => setStep("setup")}>
                Yes, Exit
              </Button>
            </CardFooter>
          </Card>
        )}

      </div>
    </DashboardShell>
  );
}
