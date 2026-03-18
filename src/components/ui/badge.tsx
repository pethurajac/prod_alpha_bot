import * as React from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";
import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-xl border px-3 py-1 text-xs font-semibold w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none backdrop-blur-sm transition-all overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-primary/20 bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg [a&]:hover:shadow-xl",
        secondary:
          "border-secondary/20 bg-gradient-to-r from-secondary to-secondary/80 text-white shadow-lg [a&]:hover:shadow-xl",
        destructive:
          "border-destructive/20 bg-gradient-to-r from-destructive to-destructive/80 text-white shadow-lg [a&]:hover:shadow-xl",
        success:
          "border-green-500/20 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg [a&]:hover:shadow-xl",
        warning:
          "border-yellow-500/20 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg [a&]:hover:shadow-xl",
        outline:
          "border-border bg-background/80 text-foreground backdrop-blur-sm [a&]:hover:bg-accent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
