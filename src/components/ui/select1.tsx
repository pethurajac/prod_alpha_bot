"use client";

import { cn } from "./utils";

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean; 
}

export function Select({
  value,
  onChange,
  children,
  className,
  disabled = false, 
}: SelectProps) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => {
        if (!disabled) {
          onChange(e.target.value);
        }
      }}
      className={cn(
        "bg-[#2B3139] border border-[rgba(155,165,183,0.2)] text-white h-[40px] rounded-md px-3",
        disabled && "opacity-60 cursor-not-allowed", 
        className
      )}
    >
      {children}
    </select>
  );
}
