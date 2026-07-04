"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  ArrowRight, 
  CheckCircle2, 
  BrainCircuit, 
  Sparkles, 
  FileSearch, 
  ShieldCheck, 
  Video, 
  Activity, 
  ChevronDown, 
  Menu, 
  X,
  Target
} from "lucide-react";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "How realistic are the mock interview questions?",
      answer: "Highly realistic. The AI dynamically generates behavioral, technical, and situational questions customized specifically to your resume and target job description, simulating actual interview rounds from top tech and finance companies."
    },
    {
      question: "Can it help me pass automated ATS scans?",
      answer: "Yes! Our ATS compatibility check analyzes keyword frequencies, format warnings, and structural elements of your resume. It lists missing skills and offers actionable phrasing changes to increase your match percentage."
    },
    {
      question: "Does it support speech-to-text for mock interviews?",
      answer: "Currently, you can type your answers or use your system's built-in voice-to-text dictation. The mock interview screen is fully designed to accommodate direct microphone inputs in the upcoming audio release."
    },
    {
      question: "Is my resume and personal data secure?",
      answer: "Absolutely. We encrypt all uploaded resumes. Your data is strictly used to customize your feedback and mock sessions, and we never share it with third parties or external AI training sets."
    }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-lg">
              I
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              Interview<span className="text-primary">AI</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
            <a href="#testimonials" className="hover:text-foreground transition-colors">Success Stories</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
            <Link href="/style-guide" className="hover:text-foreground transition-colors text-xs border border-border px-2.5 py-1 rounded-full bg-muted/40">
              Style Guide
            </Link>
          </nav>

          {/* Action buttons */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>

          {/* Mobile menu controls */}
          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-border bg-background px-6 py-6 space-y-4 animate-in fade-in slide-in-from-top-5 duration-200">
            <nav className="flex flex-col space-y-4 text-sm font-medium text-muted-foreground">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="hover:text-foreground">Features</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="hover:text-foreground">How it Works</a>
              <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="hover:text-foreground">Success Stories</a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="hover:text-foreground">FAQ</a>
              <Link href="/style-guide" onClick={() => setMobileMenuOpen(false)} className="hover:text-foreground">
                Style Guide
              </Link>
            </nav>
            <div className="h-px bg-border my-4" />
            <div className="flex flex-col gap-3">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full">Sign In</Button>
              </Link>
              <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-20 md:py-32 bg-radial-gradient">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Hero text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <Badge variant="secondary" className="px-3 py-1 text-xs gap-1 border-neutral-200 dark:border-neutral-800">
              <Sparkles className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
              <span>Personalized Interview Preparation</span>
            </Badge>

            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-foreground">
              Master your next interview. <span className="text-primary font-black">Get hired.</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              InterviewAI acts as your professional preparation partner. Scan your resume for ATS match, detect skill gaps, and run interactive simulated interview rounds with detailed STAR-method feedback.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  Prepare for Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/style-guide">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  View Style Guide
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-8 gap-y-3 pt-4 text-xs font-semibold text-muted-foreground/80">
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Instant scoring</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> ATS Compatibility scan</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> No credit card required</span>
            </div>
          </div>

          {/* Hero Preview Panel (Vercel-like Premium UI Mockup) */}
          <div className="lg:col-span-5 relative w-full max-w-md mx-auto lg:max-w-none">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-indigo-500 to-primary opacity-20 blur-xl dark:opacity-30" />
            <Card className="relative border border-border/80 shadow-2xl bg-card">
              <CardContent className="p-6 space-y-6">
                {/* Simulated Header */}
                <div className="flex items-center justify-between pb-4 border-b border-border/60">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400">
                      JD
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Jane Doe</h4>
                      <p className="text-xs text-muted-foreground">Product Engineer candidate</p>
                    </div>
                  </div>
                  <Badge variant="success">Readiness: 82%</Badge>
                </div>

                {/* Score Chart Component */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Communication Delivery</span>
                    <span>88%</span>
                  </div>
                  <Progress value={88} className="h-1.5" />

                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground">Technical Skill Match</span>
                    <span>76%</span>
                  </div>
                  <Progress value={76} className="h-1.5" />

                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-muted-foreground">ATS Compliance Score</span>
                    <span>85%</span>
                  </div>
                  <Progress value={85} className="h-1.5" />
                </div>

                {/* Simulated AI Feedback Bubble */}
                <div className="rounded-lg bg-muted/60 p-4 border border-border/30">
                  <div className="flex gap-2 mb-2 items-center">
                    <BrainCircuit className="h-4 w-4 text-indigo-500" />
                    <span className="text-xs font-semibold">Coach Feedback</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    &ldquo;Strong communication structure on behavioral answers. However, you can improve keyword relevance for Next.js by matching the specific API parameters mentioned in the description.&rdquo;
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* TRUSTED BY / SOCIAL PROOF */}
      <section className="border-y border-border/80 bg-muted/30 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs font-semibold tracking-wider text-muted-foreground/80 uppercase mb-6">
            Helping candidates prepare for rounds at top institutions
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-6 text-sm font-bold text-muted-foreground/60 tracking-wider">
            <span className="hover:text-foreground/80 transition-colors">STRIPE-MOCK</span>
            <span className="hover:text-foreground/80 transition-colors">VERCEL-LITE</span>
            <span className="hover:text-foreground/80 transition-colors">FramerX</span>
            <span className="hover:text-foreground/80 transition-colors">CLERK-AI</span>
            <span className="hover:text-foreground/80 transition-colors">NEXUS</span>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 md:py-28 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Preparation built for performance.
          </h2>
          <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
            Everything you need to step into your next interview with complete confidence, from initial resume diagnostic to live speech practice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <Card className="hover:border-indigo-500/50 hover:shadow-md transition-all duration-300">
            <CardContent className="p-6 space-y-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <FileSearch className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-lg">ATS Optimization</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Scan your resume against any target job post to check compatibility, highlight key gaps, and fix errors immediately.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:border-indigo-500/50 hover:shadow-md transition-all duration-300">
            <CardContent className="p-6 space-y-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Video className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-lg">AI Mock Sessions</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Participate in interactive, custom interview loops that adapt questions in real time based on your previous answers.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:border-indigo-500/50 hover:shadow-md transition-all duration-300">
            <CardContent className="p-6 space-y-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Activity className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-lg">Structured Grading</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Get scored on grammar, keyword density, confidence level, and structural correctness using the professional STAR method.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:border-indigo-500/50 hover:shadow-md transition-all duration-300">
            <CardContent className="p-6 space-y-4">
              <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-lg">Skill Radar</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Map your current competencies and track progress over multiple sessions to target specific technical and soft skill deficits.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-muted/30 border-y border-border/80">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Four steps to absolute clarity.</h2>
            <p className="text-muted-foreground text-sm">Getting ready has never been this streamlined.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4 text-center md:text-left relative">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm mx-auto md:mx-0">1</div>
              <h3 className="font-bold text-base">Upload Your Resume</h3>
              <p className="text-sm text-muted-foreground">Our parser analyzes your credentials and extracts a standardized set of core skills.</p>
            </div>
            <div className="space-y-4 text-center md:text-left">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm mx-auto md:mx-0">2</div>
              <h3 className="font-bold text-base">Target a Role</h3>
              <p className="text-sm text-muted-foreground">Paste any job description to instantly compare alignments and calculate keyword matches.</p>
            </div>
            <div className="space-y-4 text-center md:text-left">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm mx-auto md:mx-0">3</div>
              <h3 className="font-bold text-base">Run Simulated Round</h3>
              <p className="text-sm text-muted-foreground">Conduct mock questions tailored to the position with feedback prompts and guidance tips.</p>
            </div>
            <div className="space-y-4 text-center md:text-left">
              <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm mx-auto md:mx-0">4</div>
              <h3 className="font-bold text-base">Review & Refine</h3>
              <p className="text-sm text-muted-foreground">Check score ratings, read structural improvements, and practice again to measure progress.</p>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-20 md:py-28 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Success stories that speak.</h2>
          <p className="text-muted-foreground text-sm">Join thousands of students and engineers who landed interviews.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="bg-card">
            <CardContent className="p-6 space-y-4">
              <p className="text-sm italic text-muted-foreground">
                &ldquo;As a fresher with little interview experience, the AI mock sessions were a game-changer. The adaptiveness of the follow-up questions felt exactly like the technical panels I faced at my current job.&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-sm">AA</div>
                <div>
                  <h4 className="text-sm font-semibold">Arjun Anand</h4>
                  <p className="text-xs text-muted-foreground">Associate Engineer at TechCorp</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardContent className="p-6 space-y-4">
              <p className="text-sm italic text-muted-foreground">
                &ldquo;The ATS scanner alone was worth it. I went from getting zero responses to having three recruiters call me in the same week just by aligning my resume keywords using the suggestions.&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-sm">SP</div>
                <div>
                  <h4 className="text-sm font-semibold">Sarah Patel</h4>
                  <p className="text-xs text-muted-foreground">Career Switcher & Frontend Dev</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card">
            <CardContent className="p-6 space-y-4">
              <p className="text-sm italic text-muted-foreground">
                &ldquo;I loved the STAR-method feedback breakdown. It showed me exactly where my behavioral answers lacked direct quantitative impact and gave me direct phrasing examples to improve.&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center font-bold text-sm">MH</div>
                <div>
                  <h4 className="text-sm font-semibold">Marcus Harrison</h4>
                  <p className="text-xs text-muted-foreground">Computer Science Student</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-20 bg-muted/30 border-y border-border/80">
        <div className="max-w-3xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight">Frequently Asked Questions</h2>
            <p className="text-muted-foreground text-sm">Got questions? We have answers.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div key={index} className="border border-border rounded-lg bg-card overflow-hidden">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-5 text-left font-semibold text-sm hover:bg-muted/50 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="p-5 pt-0 text-sm text-muted-foreground border-t border-border/40 bg-muted/10 animate-in fade-in slide-in-from-top-1 duration-200">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 md:py-28 max-w-5xl mx-auto px-6">
        <Card className="border border-border shadow-xl bg-card overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <CardContent className="p-10 md:p-16 text-center space-y-6 relative">
            <Badge variant="primary" className="mx-auto">Start preparing today</Badge>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Ready to land your dream job?</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base leading-relaxed">
              Step into your next interview feeling fully prepared. Calculate your ATS compatibility and practice under pressure.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="outline" size="lg">How it Works</Button>
              </a>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border/80 bg-muted/20 py-12 text-sm text-muted-foreground">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-foreground font-black text-sm">
                I
              </div>
              <span className="text-base font-bold tracking-tight text-foreground">
                InterviewAI
              </span>
            </div>
            <p className="text-xs">Your personal AI-powered mock interview and career preparation coach.</p>
          </div>
          <div>
            <h5 className="font-semibold text-foreground mb-3">Product</h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#features" className="hover:text-foreground">Features</a></li>
              <li><a href="#how-it-works" className="hover:text-foreground">How it Works</a></li>
              <li><Link href="/style-guide" className="hover:text-foreground">Style Guide</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-foreground mb-3">Resources</h5>
            <ul className="space-y-2 text-xs">
              <li><a href="#faq" className="hover:text-foreground">FAQ</a></li>
              <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-foreground">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-foreground mb-3">Connect</h5>
            <p className="text-xs mb-2">Join our newsletter to receive career advancement tips.</p>
            <div className="flex gap-2">
              <Input type="email" placeholder="you@example.com" className="h-9 text-xs" />
              <Button size="sm" className="h-9">Subscribe</Button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-8 pt-8 border-t border-border/40 text-center text-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} InterviewAI Inc. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground">Twitter</a>
            <a href="#" className="hover:text-foreground">LinkedIn</a>
            <a href="#" className="hover:text-foreground">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
