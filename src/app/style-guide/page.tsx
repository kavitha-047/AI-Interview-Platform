"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function StyleGuidePage() {
  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50 p-8 md:p-16">
      {/* Page Header */}
      <header className="max-w-6xl mx-auto mb-16 border-b border-neutral-200 dark:border-neutral-800 pb-8">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">InterviewAI Design System</h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-lg">
          Style guide showcasing our custom, theme-aware UI primitives. Based on a true neutral scale, deep indigo accent, and subtle micro-animations.
        </p>
      </header>

      {/* Main Grid: Light Mode and Dark Mode side-by-side */}
      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        
        {/* LIGHT MODE VIEW */}
        <section className="bg-white border border-neutral-200 rounded-2xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-100">
            <h2 className="text-2xl font-bold tracking-tight">Light Mode</h2>
            <Badge variant="outline" className="bg-neutral-50">Default Theme</Badge>
          </div>
          
          <ThemeShowcase />
        </section>

        {/* DARK MODE VIEW */}
        <section className="dark bg-neutral-950 border border-neutral-800 rounded-2xl p-8 shadow-md text-neutral-50">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-neutral-800">
            <h2 className="text-2xl font-bold tracking-tight">Dark Mode</h2>
            <Badge variant="primary" className="bg-indigo-600 text-white">Active Theme</Badge>
          </div>
          
          <ThemeShowcase />
        </section>

      </main>
    </div>
  );
}

function ThemeShowcase() {
  return (
    <div className="space-y-12">
      {/* Typography */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase">01 / Typography</h3>
        <div className="space-y-3">
          <div>
            <span className="text-xs text-neutral-400 block mb-1">Heading 1</span>
            <h1 className="text-3xl font-extrabold tracking-tight">Personal AI Interview Coach</h1>
          </div>
          <div>
            <span className="text-xs text-neutral-400 block mb-1">Heading 2</span>
            <h2 className="text-2xl font-bold tracking-tight">Prepare with Mock Interviews</h2>
          </div>
          <div>
            <span className="text-xs text-neutral-400 block mb-1">Heading 3</span>
            <h3 className="text-lg font-semibold">ATS Score & Keyword Matching</h3>
          </div>
          <div>
            <span className="text-xs text-neutral-400 block mb-1">Body Text</span>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Upload your resume and get immediate feedback on format, style, and ATS compatibility.
            </p>
          </div>
          <div>
            <span className="text-xs text-neutral-400 block mb-1">Muted Text</span>
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              * Recommended format: PDF, DOCX (Max 5MB)
            </p>
          </div>
        </div>
      </section>

      {/* Buttons */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase">02 / Buttons</h3>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <Button variant="primary">Primary CTA</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost Button</Button>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Button variant="primary" size="sm">Small</Button>
            <Button variant="primary" size="md">Medium</Button>
            <Button variant="primary" size="lg">Large Button</Button>
            <Button variant="outline" className="opacity-50 pointer-events-none">Disabled</Button>
          </div>
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase">03 / Badges (Semantic)</h3>
        <div className="flex flex-wrap gap-3">
          <Badge variant="primary">Active</Badge>
          <Badge variant="secondary">Draft</Badge>
          <Badge variant="success">Completed</Badge>
          <Badge variant="warning">In Progress</Badge>
          <Badge variant="destructive">Failed</Badge>
          <Badge variant="outline">Outline Badge</Badge>
        </div>
      </section>

      {/* Inputs */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase">04 / Inputs & Forms</h3>
        <div className="space-y-4 max-w-md">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block">Name</label>
            <Input type="text" placeholder="John Doe" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block">Email (Error State)</label>
            <Input type="email" placeholder="john@example.com" error />
            <span className="text-xs text-red-500 font-medium">Please enter a valid email address.</span>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 block">Job Description</label>
            <Textarea placeholder="Paste job description here..." rows={3} />
          </div>
        </div>
      </section>

      {/* Cards */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase">05 / Cards</h3>
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Interview Readiness</CardTitle>
            <CardDescription>Based on your last 3 mock sessions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center text-sm font-medium">
              <span>Overall Score</span>
              <span className="text-indigo-600 dark:text-indigo-400">78 / 100</span>
            </div>
            <Progress value={78} />
          </CardContent>
          <CardFooter className="flex justify-between items-center text-xs text-neutral-400">
            <span>Last updated 2 hours ago</span>
            <Button variant="ghost" size="sm" className="h-8 py-1 text-xs">View Report</Button>
          </CardFooter>
        </Card>
      </section>

      {/* Progress Bars */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold tracking-wider text-neutral-400 uppercase">06 / Progress Indicators</h3>
        <div className="space-y-4 max-w-md">
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span>Resume Extracted Skills Match</span>
              <span>45%</span>
            </div>
            <Progress value={45} />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span>ATS Compatibility Score</span>
              <span>90%</span>
            </div>
            <Progress value={90} className="bg-neutral-100 dark:bg-neutral-900" />
          </div>
        </div>
      </section>
    </div>
  );
}
