"use client";
import * as React from "react";
import { cn } from "./utils";

function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="border border-[#2B3139] rounded-lg bg-[#1F2128]">
      {/* inner scroll container */}
      <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-[#2B3139] scrollbar-track-transparent">
        {children}
      </div>
    </div>
  );
}

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <table
      className={cn(
        // 👇 important: fixed table layout prevents shrinking, min-w forces scroll
        "w-full min-w-[900px] border-collapse text-sm text-left",
        className
      )}
      {...props}
    />
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      className={cn(
        "bg-[#2B3139] sticky top-0 z-10",
        className
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      className={cn(
        "divide-y divide-[#2B3139]",
        className
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn(
        "hover:bg-[#2B3139]/60 transition-colors",
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "text-[#848E9C] font-medium px-3 py-2 whitespace-nowrap",
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      className={cn(
        "text-white px-3 py-2 whitespace-nowrap",
        className
      )}
      {...props}
    />
  );
}

export {
  TableWrapper,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
};
