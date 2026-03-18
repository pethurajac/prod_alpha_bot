"use client";

import { cn } from "./utils";

interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
}

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: SeparatorProps) {
  return (
    <div
      role="separator"
      className={cn(
        orientation === "horizontal"
          ? "w-full h-px bg-border"
          : "h-full w-px bg-border",
        className
      )}
      {...props}
    />
  );
}
