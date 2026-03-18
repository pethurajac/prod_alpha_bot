"use client";

import { cn } from "./utils";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "text-sm font-medium leading-none text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}
