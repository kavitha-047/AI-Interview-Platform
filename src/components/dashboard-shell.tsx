"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { logout } from "@/lib/firebase/auth";
import { useAuth } from "@/context/auth-context";
import { db } from "@/lib/firebase/firebase";
import { doc, getDoc } from "firebase/firestore";
import {
  LayoutDashboard,
  FileText,
  Target,
  Video,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user } = useAuth();
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      setUserEmail(user.email || "");
    }, 0);

    const loadUserProfile = async () => {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          setUserName(docSnap.data().name || "");
        } else {
          setUserName(user.displayName || "");
        }
      } catch (err) {
        console.error("Failed to load user profile in shell:", err);
      }
    };

    loadUserProfile();
    return () => clearTimeout(timer);
  }, [user]);

  const getInitials = (fullName: string) => {
    if (!fullName) return "U";
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const navigationItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Resume Parsing", href: "/resume", icon: FileText },
    { name: "ATS Optimization", href: "/ats", icon: Target },
    { name: "Mock Interviews", href: "/interview", icon: Video, badge: "Live" },
    { name: "Reports & History", href: "/reports", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = async () => {
    const { error } = await logout();
    if (!error) {
      router.push("/");
    } else {
      console.error("Firebase logout failed:", error);
    }
  };

  const getPageTitle = () => {
    const activeItem = navigationItems.find(item => pathname === item.href);
    if (activeItem) return activeItem.name;
    if (pathname.includes("/interview") && pathname.includes("/feedback")) return "Mock Feedback";
    return "InterviewAI";
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground transition-colors duration-300">
      
      {/* DESKTOP SIDEBAR (Left) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-border bg-card">
        {/* Sidebar Header */}
        <div className="flex h-16 items-center px-6 border-b border-border gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary text-primary-foreground font-black text-sm">
            I
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Interview<span className="text-primary">AI</span>
          </span>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 space-y-1 px-4 py-6">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <Badge
                      variant={isActive ? "secondary" : "primary"}
                      className={`text-[9px] px-1.5 py-0.5 leading-none font-bold ${
                        isActive 
                          ? "bg-white text-indigo-600 dark:text-indigo-400" 
                          : "bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-400/10 border-0"
                      }`}
                    >
                      {item.badge}
                    </Badge>
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-border space-y-4">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
              {getInitials(userName || user?.displayName || "")}
            </div>
            <div className="flex-1 overflow-hidden text-xs">
              <p className="font-semibold truncate text-foreground">{userName || user?.displayName || "Candidate"}</p>
              <p className="text-muted-foreground truncate">{userEmail || "user@example.com"}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors text-xs h-9 gap-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Button>
        </div>
      </aside>

      {/* MOBILE HEADER (Top) */}
      <div className="flex flex-col flex-1 md:pl-64">
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/95 backdrop-blur-md px-6 md:px-8">
          <div className="flex items-center gap-4">
            {/* Mobile Hamburger menu */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="text-muted-foreground hover:text-foreground md:hidden"
              aria-label="Open Sidebar Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            <h1 className="text-lg font-semibold tracking-tight text-foreground">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
              JD
            </div>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-y-auto px-6 py-8 md:px-8">
          {children}
        </main>
      </div>

      {/* MOBILE DRAWER SHEET SLIDE-OUT */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-in fade-in duration-200">
          {/* Overlay background */}
          <div 
            onClick={() => setMobileMenuOpen(false)} 
            className="fixed inset-0 bg-neutral-900/60 dark:bg-neutral-950/80 backdrop-blur-sm"
          />

          {/* Drawer container */}
          <div className="relative flex w-full max-w-xs flex-1 flex-col bg-card pt-5 pb-4 border-r border-border animate-in slide-in-from-left duration-300">
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close Sidebar Menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Logo */}
            <div className="flex h-10 items-center px-6 gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-foreground font-black text-sm">
                I
              </div>
              <span className="text-base font-bold tracking-tight text-foreground">
                Interview<span className="text-primary">AI</span>
              </span>
            </div>

            {/* Drawer Navigation */}
            <nav className="mt-8 flex-1 space-y-1 px-4">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link key={item.name} href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    <div
                      className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.name}</span>
                      </div>
                      {item.badge && (
                        <Badge
                          variant={isActive ? "secondary" : "primary"}
                          className={`text-[9px] px-1.5 py-0.5 leading-none font-bold ${
                            isActive 
                              ? "bg-white text-indigo-600 dark:text-indigo-400" 
                              : "bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 dark:bg-indigo-400/10 border-0"
                          }`}
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </div>
                  </Link>
                );
              })}
            </nav>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-border space-y-4">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
                  {getInitials(userName || user?.displayName || "")}
                </div>
                <div className="flex-1 overflow-hidden text-xs">
                  <p className="font-semibold truncate text-foreground">{userName || user?.displayName || "Candidate"}</p>
                  <p className="text-muted-foreground truncate">{userEmail || "user@example.com"}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full justify-start text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors text-xs h-9 gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
