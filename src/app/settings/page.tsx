"use client";

import React, { useState, useEffect } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, User, Sliders, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { db } from "@/lib/firebase/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";
import { handleAppError } from "@/lib/utils/error-handler";

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "coaching">("profile");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const timer = setTimeout(() => setPageLoading(false), 0);
      return () => clearTimeout(timer);
    }

    const loadData = async () => {
      try {
        setErrorMsg(null);

        // Fetch User Info
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          const uData = userDocSnap.data();
          setName(uData.name || "");
          setEmail(uData.email || user.email || "");
          setTargetRole(uData.targetRole || "");
        } else {
          setName(user.displayName || "");
          setEmail(user.email || "");
          setTargetRole("");
        }

        // Fetch Coach Preferences settings/{uid}
        const settingsDocRef = doc(db, "settings", user.uid);
        const settingsDocSnap = await getDoc(settingsDocRef);
        if (settingsDocSnap.exists()) {
          const sData = settingsDocSnap.data();
          setDifficulty(sData.difficulty || "medium");
          setFollowUp(sData.followUp || "challenging");
        } else {
          setDifficulty("medium");
          setFollowUp("challenging");
        }
      } catch (err) {
        console.error("Failed to load settings:", err);
        const parsed = handleAppError(err);
        setErrorMsg(parsed.friendlyMessage);
      } finally {
        setPageLoading(false);
      }
    };

    loadData();
  }, [user, authLoading]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setErrorMsg(null);
    setToastMessage(null);

    try {
      // 1. Update user profile details
      const userDocRef = doc(db, "users", user.uid);
      await setDoc(userDocRef, {
        id: user.uid,
        name,
        email,
        targetRole,
      }, { merge: true });

      // 2. Update coach settings
      const settingsDocRef = doc(db, "settings", user.uid);
      await setDoc(settingsDocRef, {
        id: user.uid,
        difficulty,
        followUp,
      }, { merge: true });

      setToastMessage("Settings successfully updated and saved.");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      console.error("Failed to save settings:", err);
      const parsed = handleAppError(err);
      setErrorMsg(parsed.friendlyMessage);
    } finally {
      setIsSaving(false);
    }
  };

  if (pageLoading) {
    return (
      <DashboardShell>
        <div className="space-y-8 animate-pulse max-w-4xl mx-auto">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
        
        {/* Header */}
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Account & Settings</h2>
          <p className="text-sm text-muted-foreground">Manage your personal profile, resume metadata targets, and AI coaching behaviors.</p>
        </div>

        {/* Dynamic Toast Success Notification */}
        {toastMessage && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-top-4 duration-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>{toastMessage}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-top-4 duration-300">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Tabs Control */}
        <div className="flex border-b border-border/60 gap-4 text-sm font-semibold">
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-3 flex items-center gap-1.5 border-b-2 px-1 transition-all duration-200 cursor-pointer ${
              activeTab === "profile"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <User className="h-4 w-4" />
            <span>Profile Details</span>
          </button>
          <button
            onClick={() => setActiveTab("coaching")}
            className={`pb-3 flex items-center gap-1.5 border-b-2 px-1 transition-all duration-200 cursor-pointer ${
              activeTab === "coaching"
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sliders className="h-4 w-4" />
            <span>AI Coach Preferences</span>
          </button>
        </div>

        {/* TAB CONTENTS */}
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* PROFILE DETAILS TAB */}
          {activeTab === "profile" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Personal Account Information</CardTitle>
                <CardDescription>Update your contact info and targets used to customize mock question generations.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 max-w-lg">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Candidate Full Name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Target Role / Title</label>
                  <Input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} required />
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 pt-4 flex justify-end">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Profile"}
                </Button>
              </CardFooter>
            </Card>
          )}

          {/* AI COACH PREFERENCES TAB */}
          {activeTab === "coaching" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Simulated Interview Settings</CardTitle>
                <CardDescription>Adjust the difficulty level and follow-up aggressiveness of the mock interviewer.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 max-w-lg">
                {/* Difficulty Select */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground block">Round Difficulty</label>
                  <div className="grid grid-cols-3 gap-3">
                    {["easy", "medium", "hard"].map((level) => (
                      <div
                        key={level}
                        onClick={() => setDifficulty(level)}
                        className={`border p-3 rounded-lg text-center cursor-pointer transition-all duration-200 capitalize font-medium text-xs ${
                          difficulty === level
                            ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary font-bold text-foreground"
                            : "border-border text-muted-foreground hover:border-muted-foreground/30"
                        }`}
                      >
                        {level}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Follow-up aggressiveness Select */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground block">Follow-Up Aggressiveness</label>
                  <div className="grid grid-cols-3 gap-3">
                    {["polite", "challenging", "stress test"].map((mode) => (
                      <div
                        key={mode}
                        onClick={() => setFollowUp(mode)}
                        className={`border p-3 rounded-lg text-center cursor-pointer transition-all duration-200 capitalize font-medium text-xs ${
                          followUp === mode
                            ? "border-primary bg-indigo-500/5 dark:bg-indigo-400/5 ring-1 ring-primary font-bold text-foreground"
                            : "border-border text-muted-foreground hover:border-border-hover"
                        }`}
                      >
                        {mode}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-muted/60 p-4 border border-border/30 flex items-start gap-2.5">
                  <Sliders className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div className="text-xs text-muted-foreground leading-relaxed">
                    <p className="font-semibold text-foreground mb-1">Coaching Details:</p>
                    <p>
                      Choosing <span className="font-semibold text-foreground">challenging</span> or <span className="font-semibold text-foreground">stress test</span> will prompt the AI interviewer to generate deeper behavioral follow-up questions challenging your technical arguments.
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 pt-4 flex justify-end">
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Preferences"}
                </Button>
              </CardFooter>
            </Card>
          )}

        </form>

      </div>
    </DashboardShell>
  );
}
