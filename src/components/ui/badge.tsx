import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "primary" | "secondary" | "success" | "warning" | "destructive" | "outline";
}

function Badge({ className, variant = "primary", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        // Variants
        variant === "primary" &&
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        variant === "secondary" &&
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        variant === "success" &&
          "border-transparent bg-success/15 text-success hover:bg-success/20",
        variant === "warning" &&
          "border-transparent bg-warning/15 text-warning hover:bg-warning/20",
        variant === "destructive" &&
          "border-transparent bg-destructive/15 text-destructive hover:bg-destructive/20",
        variant === "outline" && "text-foreground border-border bg-background hover:bg-muted",
        className
      )}
      {...props}
    />
  );
}

export { Badge };
