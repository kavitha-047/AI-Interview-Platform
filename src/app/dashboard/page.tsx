"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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

// Mock Data
const radarData = [
  { subject: "Communication", score: 85 },
  { subject: "Technical", score: 76 },
  { subject: "Problem Solving", score: 80 },
  { subject: "Confidence", score: 90 },
  { subject: "Grammar", score: 78 },
];

const progressData = [
  { name: "Session 1", score: 62 },
  { name: "Session 2", score: 65 },
  { name: "Session 3", score: 68 },
  { name: "Session 4", score: 74 },
  { name: "Session 5", score: 72 },
  { name: "Session 6", score: 78 },
];

const recentInterviews = [
  {
    id: "int-101",
    role: "Senior Frontend Engineer",
    company: "Vercel-Mock",
    date: "July 28, 2026",
    score: 82,
    status: "Completed",
  },
  {
    id: "int-102",
    role: "Fullstack Developer",
    company: "Stripe-Mock",
    date: "July 20, 2026",
    score: 75,
    status: "Completed",
  },
  {
    id: "int-103",
    role: "React Native Developer",
    company: "Framer-Mock",
    date: "July 12, 2026",
    score: 68,
    status: "Completed",
  },
];

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Welcome back, Jane</h2>
            <p className="text-sm text-muted-foreground">Here is a review of your interview readiness and parsing scores.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/resume">
              <Button variant="outline" className="gap-2">
                <FileUp className="h-4 w-4" />
                <span>Upload Resume</span>
              </Button>
            </Link>
            <Link href="/interview">
              <Button className="gap-2">
                <Play className="h-4 w-4 fill-current" />
                <span>Practice Mock</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* TOP ROW STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Readiness Circle Gauge */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                Interview Readiness
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tracking-tight">78%</span>
                <Badge variant="success" className="text-[10px] py-0 px-1.5 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>+6%</span>
                </Badge>
              </div>
              <Progress value={78} />
              <p className="text-xs text-muted-foreground">
                Based on communication metrics, grammar consistency, and keyword density.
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
                <span className="text-4xl font-extrabold tracking-tight">85%</span>
                <Badge variant="warning" className="text-[10px] py-0 px-1.5 flex items-center gap-0.5">
                  <AlertCircle className="h-3 w-3" />
                  <span>2 Gaps</span>
                </Badge>
              </div>
              <Progress value={85} />
              <p className="text-xs text-muted-foreground truncate">
                Target: Senior Frontend Engineer at Vercel
              </p>
            </CardContent>
          </Card>

          {/* Quick Stats Summary */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
                Activity Quick Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-1">
              <div className="flex justify-between items-center text-sm border-b border-border/40 pb-2">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> Completed Sessions
                </span>
                <span className="font-semibold text-foreground">6 Rounds</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Search className="h-4 w-4" /> ATS Scans Conducted
                </span>
                <span className="font-semibold text-foreground">4 Checks</span>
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
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-muted-foreground font-semibold">
                    <th className="px-6 py-3">Role Target</th>
                    <th className="px-6 py-3">Fictitious Employer</th>
                    <th className="px-6 py-3">Date Taken</th>
                    <th className="px-6 py-3">Mock Score</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {recentInterviews.map((session) => (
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
                        <Link href={`/interview/${session.id}/feedback`}>
                          <Button variant="outline" size="sm" className="h-8 text-xs font-semibold">
                            View Feedback
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </DashboardShell>
  );
}
