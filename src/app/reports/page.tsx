"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  FileDown,
  Search,
  Filter,
  Video,
  FileCheck,
  ChevronRight,
  TrendingUp,
  Download,
  AlertCircle,
  RefreshCw
} from "lucide-react";

// Mock Reports History Data
const mockReports = [
  {
    id: "int-101",
    type: "Mock Interview",
    role: "Senior Frontend Engineer",
    company: "Vercel-Mock",
    date: "2026-07-28",
    score: 82,
    category: "frontend",
  },
  {
    id: "ats-201",
    type: "ATS Scan",
    role: "Frontend Engineer",
    company: "Vercel-Mock",
    date: "2026-07-25",
    score: 85,
    category: "frontend",
  },
  {
    id: "int-102",
    type: "Mock Interview",
    role: "Fullstack Developer",
    company: "Stripe-Mock",
    date: "2026-07-20",
    score: 75,
    category: "fullstack",
  },
  {
    id: "ats-202",
    type: "ATS Scan",
    role: "Backend Engineer",
    company: "Stripe-Mock",
    date: "2026-07-18",
    score: 68,
    category: "backend",
  },
  {
    id: "int-103",
    type: "Mock Interview",
    role: "React Native Developer",
    company: "Framer-Mock",
    date: "2026-07-12",
    score: 68,
    category: "frontend",
  },
  {
    id: "int-104",
    type: "Mock Interview",
    role: "Behavioral Round",
    company: "Innovate-Mock",
    date: "2026-07-05",
    score: 90,
    category: "behavioral",
  }
];

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "interview" | "ats">("all");
  const [filterCategory, setFilterCategory] = useState<"all" | "frontend" | "backend" | "fullstack" | "behavioral">("all");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const handleDownload = (id: string) => {
    setDownloadingId(id);
    setTimeout(() => {
      setDownloadingId(null);
      setSuccessToast(`Report ${id} successfully compiled and downloaded as PDF.`);
      setTimeout(() => setSuccessToast(null), 3000);
    }, 1500);
  };

  // Filter Logic
  const filteredReports = mockReports.filter((report) => {
    const matchesSearch = report.role.toLowerCase().includes(search.toLowerCase()) || 
                          report.company.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = filterType === "all" || 
                        (filterType === "interview" && report.type === "Mock Interview") ||
                        (filterType === "ats" && report.type === "ATS Scan");

    const matchesCategory = filterCategory === "all" || report.category === filterCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <DashboardShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Reports & History</h2>
            <p className="text-sm text-muted-foreground">Access scoring analytics and download feedback records of all past rounds.</p>
          </div>
        </div>

        {/* Dynamic Toast Success Notification */}
        {successToast && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-lg flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-top-4 duration-300">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>{successToast}</span>
          </div>
        )}

        {/* FILTER BAR CARDS */}
        <Card>
          <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search role or company..."
                className="pl-9 h-9 text-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
              <span className="text-xs font-semibold text-muted-foreground mr-1 hidden sm:inline flex items-center gap-1">
                <Filter className="h-3.5 w-3.5" /> Filter by:
              </span>
              
              {/* Type Select */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-background border border-border text-xs rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
              >
                <option value="all">All Types</option>
                <option value="interview">Mock Interviews</option>
                <option value="ats">ATS Scans</option>
              </select>

              {/* Category Select */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="bg-background border border-border text-xs rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
              >
                <option value="all">All Categories</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="fullstack">Fullstack</option>
                <option value="behavioral">Behavioral</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* REPORTS TABLE CARD */}
        <Card>
          <CardContent className="p-0">
            {filteredReports.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground space-y-2">
                <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm font-semibold">No records found</p>
                <p className="text-xs">Adjust your search parameters or category filter dropdowns to locate reports.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-muted-foreground font-semibold">
                      <th className="px-6 py-3">Type</th>
                      <th className="px-6 py-3">Role Target</th>
                      <th className="px-6 py-3">Target Employer</th>
                      <th className="px-6 py-3">Date Taken</th>
                      <th className="px-6 py-3">Score</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredReports.map((report) => (
                      <tr key={report.id} className="hover:bg-muted/15 transition-colors">
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1.5 font-medium text-foreground">
                            {report.type === "Mock Interview" ? (
                              <Video className="h-4 w-4 text-indigo-500 shrink-0" />
                            ) : (
                              <FileCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                            )}
                            <span className="text-xs">{report.type}</span>
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-foreground">{report.role}</td>
                        <td className="px-6 py-4 text-muted-foreground">{report.company}</td>
                        <td className="px-6 py-4 text-muted-foreground">{report.date}</td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={report.score >= 80 ? "success" : report.score >= 70 ? "warning" : "destructive"}
                            className="font-bold"
                          >
                            {report.score} / 100
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right flex justify-end gap-2 items-center">
                          {report.type === "Mock Interview" ? (
                            <Link href={`/interview/${report.id}/feedback`}>
                              <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold gap-1">
                                <span>Feedback</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          ) : (
                            <Link href="/ats">
                              <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold gap-1">
                                <span>Review ATS</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs font-semibold gap-1"
                            onClick={() => handleDownload(report.id)}
                            disabled={downloadingId === report.id}
                          >
                            {downloadingId === report.id ? (
                              <>
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                                <span>Wait...</span>
                              </>
                            ) : (
                              <>
                                <Download className="h-3.5 w-3.5" />
                                <span>PDF</span>
                              </>
                            )}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardShell>
  );
}
export function CheckCircle2({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className={className}
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}
