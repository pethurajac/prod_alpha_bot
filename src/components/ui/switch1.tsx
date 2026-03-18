"use client";

import { cn } from "./utils";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
  className?: string;
}

export function Switch({ checked, onCheckedChange, className }: SwitchProps) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-[1.15rem] w-8 rounded-full transition-colors",
        checked ? "bg-blue-400" : "bg-gray-600",
        className
      )}
    >
      <span
        className={cn(
          "absolute left-[2px] top-[2px] h-3.5 w-3.5 rounded-full bg-white transition-transform",
          checked && "translate-x-[14px]"
        )}
      />
    </button>
  );
}
