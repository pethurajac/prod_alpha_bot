import * as React from "react";
import { cn } from "./utils";

// block e, E, +, -
const blockInvalidChars = (e: React.KeyboardEvent<HTMLInputElement>) => {
  const invalidChars = ["e", "E", "+", "-"];
  if (invalidChars.includes(e.key)) {
    e.preventDefault();
  }
};

function Input({
  className,
  type,
  onKeyDown,
  onInput,
  required,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      required={required}
      data-slot="input"
      onKeyDown={(e) => {
        // block e, E, +, -
        if (type === "number") blockInvalidChars(e);
        if (onKeyDown) onKeyDown(e);
      }}
      onInput={(e) => {
        if (type === "number" && Number(e.currentTarget.value) < 0) {
          e.currentTarget.value = "";
        }
        if (onInput) onInput(e);
      }}
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 flex h-12 w-full min-w-0 rounded-md border px-3 py-1 text-sm bg-input-background transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-[16px]",
        "border-[#9ba5b733]",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  );
}

export { Input };
