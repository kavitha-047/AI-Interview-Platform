"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { queryDocuments, getDocument } from "@/lib/firebase/firestore";
import { where, type DocumentData } from "firebase/firestore";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { handleAppError } from "@/lib/utils/error-handler";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import {
  Play,
  FileUp,
  Search,
  Sparkles,
  TrendingUp,
  AlertCircle,
  Clock,
  ArrowUpRight
} from "lucide-react";

// Mock Fallback Data in case Firestore database is empty
const defaultRadarData = [
  { subject: "Communication", score: 85 },
  { subject: "Technical", score: 76 },
  { subject: "Problem Solving", score: 80 },
  { subject: "Confidence", score: 90 },
  { subject: "Grammar", score: 78 },
];

const defaultProgressData = [
  { name: "Session 1", score: 62 },
  { name: "Session 2", score: 65 },
  { name: "Session 3", score: 68 },
  { name: "Session 4", score: 74 },
  { name: "Session 5", score: 72 },
  { name: "Session 6", score: 78 },
];

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [mounted, setMounted] = useState(false);

  // Firestore fetched records
  const [atsScans, setAtsScans] = useState<DocumentData[]>([]);
  const [interviews, setInterviews] = useState<DocumentData[]>([]);
  const [latestResume, setLatestResume] = useState<DocumentData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [userName, setUserName] = useState("");

  // Latest states for status widgets
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [atsTitle, setAtsTitle] = useState<string | null>(null);
  const [atsGaps, setAtsGaps] = useState<number>(0);
  const [latestInterview, setLatestInterview] = useState<{ role: string; currentQuestion: number; status: string } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (authLoading || !user) return;

    const loadAnalyticsData = async () => {
      try {
        setErrorMsg(null);
        
        // Fetch User Info
        const userRes = await getDocument("users", user.uid);
        if (!userRes.error && userRes.data) {
          setUserName(userRes.data.name || "");
        }

        // 1. Fetch Resumes
        const resRes = await queryDocuments("resumes", where("userId", "==", user.uid));
        if (!resRes.error && resRes.data && resRes.data.length > 0) {
          const sortedRes = [...resRes.data].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          setLatestResume(sortedRes[0]);
        }

        // 2. Fetch ATS Scans
        const atsRes = await queryDocuments("atsReports", where("userId", "==", user.uid));
        if (!atsRes.error && atsRes.data) {
          setAtsScans(atsRes.data);
          
          if (atsRes.data.length > 0) {
            const sortedAts = [...atsRes.data].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            const latestAts = sortedAts[0];
            if (latestAts && latestAts.analysis) {
              setAtsScore(latestAts.analysis.score);
              setAtsTitle(latestAts.jobTitle || "Target Position");
              setAtsGaps(latestAts.analysis.missingSkills?.length || 0);
            }
          }
        }

        // 3. Fetch Interview Sessions
        const intRes = await queryDocuments("interviewSessions", where("userId", "==", user.uid));
        if (!intRes.error && intRes.data) {
          setInterviews(intRes.data);

          if (intRes.data.length > 0) {
            const sortedInt = [...intRes.data].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            const latestInt = sortedInt[0];
            if (latestInt) {
              setLatestInterview({
                role: latestInt.role || "Mock Prep",
                currentQuestion: latestInt.currentQuestion || 1,
                status: latestInt.status || "active"
              });
            }
          }
        }
      } catch (err) {
        const parsedErr = handleAppError(err);
        setErrorMsg(parsedErr.friendlyMessage);
      } finally {
        setLoadingAnalytics(false);
      }
    };

    loadAnalyticsData();
  }, [user, authLoading]);

  // Analytics Calculations
  const totalInterviews = interviews.length;
  const completedInterviews = interviews.filter(i => i.status === "completed").length;
  
  const completedAts = atsScans.filter(a => a.analysis && typeof a.analysis.score === "number");
  const avgAtsScore = completedAts.length > 0
    ? Math.round(completedAts.reduce((sum, item) => sum + item.analysis.score, 0) / completedAts.length)
    : 0;

  const completedInt = interviews.filter(i => i.status === "completed" && i.evaluation);
  const avgIntScore = completedInt.length > 0
    ? Math.round(completedInt.reduce((sum, item) => sum + item.evaluation.overallScore, 0) / completedInt.length)
    : 0;

  const resumeScoreVal = latestResume ? (latestResume.score || 70) : 0;

  // Radar Data
  let commSum = 0, techSum = 0, probSum = 0, confSum = 0, gramSum = 0;
  completedInt.forEach(i => {
    commSum += i.evaluation.communication || 0;
    techSum += i.evaluation.technical || 0;
    probSum += i.evaluation.problemSolving || 0;
    confSum += i.evaluation.confidence || 0;
    gramSum += i.evaluation.grammar || 0;
  });
  const len = completedInt.length || 1;
  const radarData = completedInt.length > 0 ? [
    { subject: "Communication", score: Math.round(commSum / len) },
    { subject: "Technical", score: Math.round(techSum / len) },
    { subject: "Problem Solving", score: Math.round(probSum / len) },
    { subject: "Confidence", score: Math.round(confSum / len) },
    { subject: "Grammar", score: Math.round(gramSum / len) },
  ] : defaultRadarData;

  // Trend Data (Line Data)
  const sortedCompleted = [...completedInt].sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
  const progressData = sortedCompleted.length > 0
    ? sortedCompleted.map((item, idx) => ({
        name: `Session ${idx + 1}`,
        score: item.evaluation.overallScore
      }))
    : defaultProgressData;

  // Recent Interviews
  const sortedIntDesc = [...interviews].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const displayRecentInterviews = sortedIntDesc.slice(0, 3).map(i => {
    const scoreVal = i.status === "completed" ? (i.evaluation?.overallScore || 0) : Math.round(((i.currentQuestion || 1) / 10) * 100);
    return {
      id: i.id || "int",
      role: (i.role || "Frontend").toUpperCase() + " Prep",
      company: i.status === "completed" ? "Completed Round" : `Active (${i.currentQuestion}/10)`,
      date: i.createdAt?.seconds ? new Date(i.createdAt.seconds * 1000).toLocaleDateString() : "Recent",
      score: scoreVal,
      status: i.status || "active"
    };
  });

  if (loadingAnalytics) {
    return (
      <DashboardShell>
        <div className="space-y-8 animate-pulse">
          {/* Welcome Banner Skeleton */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            <div className="flex gap-3">
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-28" />
            </div>
          </div>
          {/* Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
          {/* Charts Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-[380px] w-full" />
            <Skeleton className="h-[380px] w-full" />
          </div>
          {/* Table Skeleton */}
          <Skeleton className="h-64 w-full" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        {/* Error Alert block if any */}
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome back, {userName || user?.displayName || user?.email?.split("@")[0] || "Candidate"}
            </h2>
            <p className="text-sm text-muted-foreground">Here is a review of your interview readiness and parsing scores.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/resume">
              <Button variant="outline" className="gap-2" aria-label="Upload Resume">
                <FileUp className="h-4 w-4" />
                <span>Upload Resume</span>
              </Button>
            </Link>
            <Link href="/interview">
              <Button className="gap-2" aria-label="Practice Mock Interview">
                <Play className="h-4 w-4 fill-current" />
                <span>Practice Mock</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* TOP ROW STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Latest Interview Widget */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                Latest Interview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">
                  {latestInterview ? `${Math.round((latestInterview.currentQuestion / 10) * 100)}%` : "0%"}
                </span>
                <Badge
                  variant={latestInterview?.status === "completed" ? "success" : "warning"}
                  className="text-[10px] py-0 px-1.5 flex items-center gap-0.5 uppercase font-bold"
                >
                  <span>{latestInterview ? latestInterview.status : "No session"}</span>
                </Badge>
              </div>
              <Progress value={latestInterview ? (latestInterview.currentQuestion / 10) * 100 : 0} />
              <p className="text-xs text-muted-foreground truncate">
                {latestInterview
                  ? `Role: ${latestInterview.role.toUpperCase()} (${latestInterview.currentQuestion}/10 Answered)`
                  : "Start an adaptive mock round to get graded"}
              </p>
            </CardContent>
          </Card>

          {/* ATS Score tracker */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                Latest ATS Matching
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">
                  {atsScore !== null ? `${atsScore}%` : "0%"}
                </span>
                <Badge
                  variant={atsScore !== null && atsScore >= 80 ? "success" : "warning"}
                  className="text-[10px] py-0 px-1.5 flex items-center gap-0.5"
                >
                  <AlertCircle className="h-3 w-3" />
                  <span>{atsScore !== null ? `${atsGaps} Gaps` : "No scans"}</span>
                </Badge>
              </div>
              <Progress value={atsScore || 0} />
              <p className="text-xs text-muted-foreground truncate animate-in fade-in">
                {atsScore !== null ? `Target: ${atsTitle}` : "Target: Run compliance check"}
              </p>
            </CardContent>
          </Card>

          {/* Activity Quick Overview */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                Analytics Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-1 text-xs">
              <div className="flex justify-between items-center border-b border-border/40 pb-1.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Total Interviews
                </span>
                <span className="font-bold text-foreground">{totalInterviews} rounds</span>
              </div>
              <div className="flex justify-between items-center border-b border-border/40 pb-1.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" /> Completed Rounds
                </span>
                <span className="font-bold text-foreground">{completedInterviews} sessions</span>
              </div>
              <div className="flex justify-between items-center border-b border-border/40 pb-1.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Search className="h-3.5 w-3.5" /> Avg ATS Score
                </span>
                <span className="font-bold text-foreground">{avgAtsScore}%</span>
              </div>
              <div className="flex justify-between items-center border-b border-border/40 pb-1.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-indigo-500" /> Avg Mock Score
                </span>
                <span className="font-bold text-foreground">{avgIntScore}%</span>
              </div>
              <div className="flex justify-between items-center pt-0.5">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5" /> Resume Completeness
                </span>
                <span className="font-bold text-foreground">{resumeScoreVal}%</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MIDDLE ROW CHARTS (Radar & Progress) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Skill Dimensions</CardTitle>
              <CardDescription>Performance comparison across standard competencies</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center items-center h-[300px]">
              {!mounted ? (
                // Skeleton loading screen
                <div className="w-full h-full bg-muted/40 animate-pulse rounded-lg flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Loading chart data...</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "var(--muted-foreground)" }} />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#4f46e5"
                      fill="#4f46e5"
                      fillOpacity={0.15}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Line Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Readiness Trend</CardTitle>
              <CardDescription>Progression of interview feedback scores over time</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              {!mounted ? (
                // Skeleton loading screen
                <div className="w-full h-full bg-muted/40 animate-pulse rounded-lg flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">Loading trend data...</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={progressData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                    <YAxis domain={[40, 100]} stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)" }} 
                      labelStyle={{ color: "var(--foreground)" }} 
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#4f46e5"
                      strokeWidth={2.5}
                      activeDot={{ r: 6 }}
                      dot={{ strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {/* BOTTOM ROW LIST TABLE */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Mock Interviews</CardTitle>
              <CardDescription>Review details of your latest simulated rounds</CardDescription>
            </div>
            <Link href="/reports">
              <Button variant="ghost" size="sm" className="gap-1 h-8">
                <span>All Reports</span>
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0 border-t border-border/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm" aria-label="Recent Mock Interviews Table">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-muted-foreground font-semibold">
                    <th className="px-6 py-3">Role Target</th>
                    <th className="px-6 py-3">Employer / Status</th>
                    <th className="px-6 py-3">Date Taken</th>
                    <th className="px-6 py-3">Mock Score</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {displayRecentInterviews.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                        <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                        <p className="text-sm font-semibold">No recent mock sessions</p>
                        <p className="text-xs">Start a practice mock session from the dashboard to track your performance.</p>
                      </td>
                    </tr>
                  ) : (
                    displayRecentInterviews.map((session) => (
                      <tr key={session.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4 font-medium text-foreground">{session.role}</td>
                        <td className="px-6 py-4 text-muted-foreground">{session.company}</td>
                        <td className="px-6 py-4 text-muted-foreground">{session.date}</td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={session.score >= 80 ? "success" : session.score >= 70 ? "warning" : "destructive"}
                          >
                            {session.score} / 100
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link href={session.status === "active" ? `/interview?sessionId=${session.id}` : `/interview/${session.id}/feedback`}>
                            <Button variant="outline" size="sm" className="h-8 text-xs font-semibold">
                              {session.status === "active" ? "Resume Prep" : "View Feedback"}
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </DashboardShell>
  );
}
