"use client";

import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "destructive" | "ghost" | "premium";
  size?: "default" | "sm" | "lg" | "icon";
}

export function Button({
  type = "button",
  variant = "default",
  size = "default",
  className = "",
  disabled,
  children,
  ...props
}: ButtonProps) {
  const base =
    "font-medium text-sm transition flex items-center justify-center inline-flex ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

  const variants: Record<string, string> = {
    default: "bg-blue-600 hover:bg-blue-700 text-white rounded-md",
    outline: "border border-gray-500 text-white hover:bg-gray-700 rounded-md",
    destructive: "bg-red-600 hover:bg-red-700 text-white rounded-md",
    ghost: "hover:bg-accent hover:text-accent-foreground text-gray-400 bg-transparent border-transparent rounded-md",
    premium: "bg-gradient-to-r from-[#B2A4FF] to-[#BAB3E7] hover:opacity-90 text-black font-black uppercase tracking-widest shadow-[0_0_20px_rgba(178,164,255,0.2)] rounded-[10px]",
  };

  const sizes: Record<string, string> = {
    default: "h-10 px-4 py-2",
    sm: "h-7 px-3 text-xs",
    lg: "h-11 px-8",
    icon: "h-10 w-10",
  };

  const disabledClass = disabled ? "opacity-60 cursor-not-allowed" : "";

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${sizes[size] || sizes.default} ${variants[variant] || variants.default} ${disabledClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
