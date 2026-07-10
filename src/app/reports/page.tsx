"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { queryDocuments, deleteDocument } from "@/lib/firebase/firestore";
import { where, type DocumentData } from "firebase/firestore";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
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
  Download,
  AlertCircle,
  Trash2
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

interface ReportItem {
  id: string;
  type: "ATS Scan" | "Mock Interview";
  role: string;
  company: string;
  date: string;
  score: number;
  category: "frontend" | "backend" | "fullstack" | "behavioral";
  isReal: boolean;
  status: string;
}

export default function ReportsPage() {
  const { user, loading: authLoading } = useAuth();
  const [atsScans, setAtsScans] = useState<DocumentData[]>([]);
  const [interviewSessions, setInterviewSessions] = useState<DocumentData[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "interview" | "ats">("all");
  const [filterCategory, setFilterCategory] = useState<"all" | "frontend" | "backend" | "fullstack" | "behavioral">("all");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "score-desc" | "score-asc">("date-desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;

    const loadAtsReports = async () => {
      try {
        const { data, error } = await queryDocuments(
          "atsReports",
          where("userId", "==", user.uid)
        );

        if (!error && data) {
          setAtsScans(data);
        }
      } catch (e) {
        console.error("Failed to load user scan logs:", e);
      }
    };

    const loadInterviewSessions = async () => {
      try {
        const { data, error } = await queryDocuments(
          "interviewSessions",
          where("userId", "==", user.uid)
        );

        if (!error && data) {
          setInterviewSessions(data);
        }
      } catch (e) {
        console.error("Failed to load user interview sessions:", e);
      }
    };

    loadAtsReports();
    loadInterviewSessions();
  }, [user, authLoading]);

  // Reset pagination to first page upon filter/sort updates
  useEffect(() => {
    const timer = setTimeout(() => setCurrentPage(1), 0);
    return () => clearTimeout(timer);
  }, [search, filterType, filterCategory, sortBy]);

  const handleDelete = async (id: string, type: "ATS Scan" | "Mock Interview") => {
    if (!confirm(`Are you sure you want to delete this ${type} report? This action cannot be undone.`)) return;
    setDeletingId(id);
    try {
      const collectionName = type === "ATS Scan" ? "atsReports" : "interviewSessions";
      const { error } = await deleteDocument(collectionName, id);
      
      if (error) {
        throw new Error(error);
      }

      setSuccessToast(`${type} record deleted successfully.`);
      setTimeout(() => setSuccessToast(null), 3000);

      // Local state update
      if (type === "ATS Scan") {
        setAtsScans((prev) => prev.filter((item) => item.id !== id));
      } else {
        setInterviewSessions((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Failed to delete record.";
      alert(errMsg);
    } finally {
      setDeletingId(null);
    }
  };

  const exportToJson = (report: ReportItem) => {
    const cleanReport = {
      id: report.id,
      type: report.type,
      role: report.role,
      company: report.company,
      date: report.date,
      score: report.score,
      status: report.status
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(cleanReport, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${report.type.toLowerCase().replace(" ", "-")}-${report.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportToPdf = (report: ReportItem) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${report.type} - ${report.role}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
            h1 { border-bottom: 2px solid #4f46e5; padding-bottom: 10px; color: #4f46e5; }
            .meta-row { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; color: #666; }
            .score-box { background: #f3f4f6; border-radius: 8px; padding: 20px; text-align: center; margin-bottom: 30px; }
            .score-box h2 { font-size: 48px; margin: 10px 0; color: #10b981; }
          </style>
        </head>
        <body>
          <h1>${report.type} Report</h1>
          <div class="meta-row">
            <div><strong>Target Position:</strong> ${report.role}</div>
            <div><strong>Date:</strong> ${report.date}</div>
          </div>
          <div class="score-box">
             <div>Overall Score</div>
             <h2>${report.score} / 100</h2>
             <div>Status: ${report.status?.toUpperCase() || "COMPLETED"}</div>
          </div>
          <p>This report has been compiled and exported from your InterviewAI profile dashboard.</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const guessCategory = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("backend")) return "backend" as const;
    if (t.includes("fullstack")) return "fullstack" as const;
    if (t.includes("behavioral")) return "behavioral" as const;
    return "frontend" as const;
  };

  // Map real ATS scans
  const realAtsReports = atsScans.map((doc) => ({
    id: doc.id || "ats-report",
    type: "ATS Scan" as const,
    role: doc.jobTitle || "Frontend Engineer",
    company: "Target Employer",
    date: doc.createdAt?.seconds 
      ? new Date(doc.createdAt.seconds * 1000).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0],
    score: doc.analysis?.score || 0,
    category: guessCategory(doc.jobTitle || ""),
    isReal: true,
    status: "completed" as const
  }));

  // Map real Interview Sessions
  const realInterviewReports = interviewSessions.map((doc) => {
    const score = doc.status === "completed" ? 85 : Math.round(((doc.currentQuestion || 1) / 10) * 100);
    return {
      id: doc.id || "int-report",
      type: "Mock Interview" as const,
      role: (doc.role || "Frontend").toUpperCase() + " Prep Session",
      company: "InterviewAI Coach",
      date: doc.createdAt?.seconds 
        ? new Date(doc.createdAt.seconds * 1000).toISOString().split('T')[0] 
        : new Date().toISOString().split('T')[0],
      score: score,
      category: guessCategory(doc.role || ""),
      isReal: true,
      status: doc.status || "active"
    };
  });

  // Combine them: Keep mock interviews, replace mock ATS scans
  const mockInterviews = mockReports.filter((r) => r.type === "Mock Interview").map(item => ({
    ...item,
    type: item.type as "Mock Interview" | "ATS Scan",
    category: item.category as "frontend" | "backend" | "fullstack" | "behavioral",
    isReal: false,
    status: "completed" as const
  }));

  const combinedReports = [...realAtsReports, ...realInterviewReports, ...mockInterviews];

  // Filter Logic
  const filteredReports = combinedReports.filter((report) => {
    const matchesSearch = report.role.toLowerCase().includes(search.toLowerCase()) || 
                          report.company.toLowerCase().includes(search.toLowerCase());
    
    const matchesType = filterType === "all" || 
                        (filterType === "interview" && report.type === "Mock Interview") ||
                        (filterType === "ats" && report.type === "ATS Scan");

    const matchesCategory = filterCategory === "all" || report.category === filterCategory;

    return matchesSearch && matchesType && matchesCategory;
  });

  // Sort Logic
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortBy === "date-desc") {
      return b.date.localeCompare(a.date);
    } else if (sortBy === "date-asc") {
      return a.date.localeCompare(b.date);
    } else if (sortBy === "score-desc") {
      return b.score - a.score;
    } else if (sortBy === "score-asc") {
      return a.score - b.score;
    }
    return 0;
  });

  // Pagination Logic
  const totalPages = Math.ceil(sortedReports.length / itemsPerPage);
  const paginatedReports = sortedReports.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
                onChange={(e) => setFilterType(e.target.value as "all" | "interview" | "ats")}
                className="bg-background border border-border text-xs rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
              >
                <option value="all">All Types</option>
                <option value="interview">Mock Interviews</option>
                <option value="ats">ATS Scans</option>
              </select>

              {/* Category Select */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as "all" | "frontend" | "backend" | "fullstack" | "behavioral")}
                className="bg-background border border-border text-xs rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
              >
                <option value="all">All Categories</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="fullstack">Fullstack</option>
                <option value="behavioral">Behavioral</option>
              </select>

              {/* Sort Select */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "date-desc" | "date-asc" | "score-desc" | "score-asc")}
                className="bg-background border border-border text-xs rounded-lg px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-medium"
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="score-desc">Highest Score</option>
                <option value="score-asc">Lowest Score</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* REPORTS TABLE CARD */}
        <Card>
          <CardContent className="p-0">
            {paginatedReports.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground space-y-2">
                <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                <p className="text-sm font-semibold">No records found</p>
                <p className="text-xs">Adjust your search parameters or filter options to locate reports.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm" aria-label="Reports and History Table">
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
                    {paginatedReports.map((report) => (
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
                            <Link href={report.isReal && report.status === "active" ? `/interview?sessionId=${report.id}` : `/interview/${report.id}/feedback`}>
                              <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold gap-1">
                                <span>{report.isReal && report.status === "active" ? "Resume" : "Feedback"}</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          ) : (
                            <Link href={report.isReal ? `/ats?id=${report.id}` : "/ats"}>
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
                            onClick={() => exportToPdf(report)}
                            title="Export to PDF"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>PDF</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-xs font-semibold gap-1"
                            onClick={() => exportToJson(report)}
                            title="Export to JSON"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                            <span>JSON</span>
                          </Button>
                          {report.isReal && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs font-semibold text-red-500 hover:bg-red-500/10 gap-1"
                              onClick={() => handleDelete(report.id, report.type)}
                              disabled={deletingId === report.id}
                              title="Delete Record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-border/60 text-xs">
                <span className="text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                  {Math.min(currentPage * itemsPerPage, sortedReports.length)} of{" "}
                  {sortedReports.length} records
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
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
