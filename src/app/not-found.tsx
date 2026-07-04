"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 transition-colors duration-300 relative">
      {/* Top right theme toggle */}
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full text-center space-y-6 animate-in fade-in duration-300">
        
        {/* Brand logo */}
        <div className="flex justify-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-primary text-primary-foreground font-black text-sm">
              I
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              Interview<span className="text-primary">AI</span>
            </span>
          </Link>
        </div>

        {/* Graphic icon */}
        <div className="h-20 w-20 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/10">
          <FileQuestion className="h-10 w-10" />
        </div>

        {/* Messaging */}
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">404 Error</h1>
          <h2 className="text-lg font-bold tracking-tight text-foreground">Page Not Found</h2>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
            The page you are looking for doesn&apos;t exist or was relocated. Please verify the URL or return to your dashboard.
          </p>
        </div>

        {/* CTAs */}
        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button className="w-full sm:w-auto gap-2">
              <Home className="h-4 w-4" />
              <span>Go to Dashboard</span>
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}
