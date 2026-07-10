"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { registerWithEmail } from "@/lib/firebase/auth";
import { addDocument } from "@/lib/firebase/firestore";

const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setAuthError(null);

    const { user, error } = await registerWithEmail(data.email, data.password);
    
    if (error) {
      setAuthError(error);
      setIsLoading(false);
      return;
    }

    if (user) {
      // 1. Create a user record in the 'users' collection
      const userProfileResult = await addDocument(
        "users",
        {
          id: user.uid,
          name: data.name,
          email: data.email,
          targetRole: "", // Initialize as empty target role
        },
        user.uid
      );

      if (userProfileResult.error) {
        console.error("Firestore user creation failed:", userProfileResult.error);
      }

      // 2. Initialize default user settings in the 'settings' collection
      const userSettingsResult = await addDocument(
        "settings",
        {
          id: user.uid,
          userId: user.uid,
          difficulty: "medium",
          followUp: "challenging",
          followUpAggressiveness: "challenging", // Keep for compatibility
        },
        user.uid
      );

      if (userSettingsResult.error) {
        console.error("Firestore settings initialization failed:", userSettingsResult.error);
      }

      router.push("/dashboard");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 transition-colors duration-300 relative">
      {/* Top right theme switcher */}
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md space-y-6">
        {/* Brand logo */}
        <div className="flex flex-col items-center space-y-2 text-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-black text-xl">
              I
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground">
              Interview<span className="text-primary">AI</span>
            </span>
          </Link>
          <h1 className="text-xl font-semibold tracking-tight mt-2 text-foreground">
            Create an account
          </h1>
          <p className="text-sm text-muted-foreground">
            Get instant access to your personalized AI interview coach
          </p>
        </div>

        <Card className="border border-border bg-card shadow-lg">
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader className="space-y-1">
              <CardTitle className="text-lg">Sign Up</CardTitle>
              <CardDescription>
                Fill in the details below to register
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {authError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-xs font-medium">
                  {authError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Full Name
                </label>
                <Input
                  type="text"
                  placeholder="John Doe"
                  error={!!errors.name}
                  disabled={isLoading}
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs text-red-500 font-medium">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  error={!!errors.email}
                  disabled={isLoading}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 font-medium">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                  Password
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  error={!!errors.password}
                  disabled={isLoading}
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-xs text-red-500 font-medium">
                    {errors.password.message}
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Creating account..." : "Get Started"}
              </Button>

              <div className="text-center text-xs text-muted-foreground">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                >
                  Sign In
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
