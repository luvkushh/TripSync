import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-tight",
  {
    variants: {
      variant: {
        navy: "bg-[#0B132B] text-white",
        lime: "bg-[#C6F632] text-[#0B132B]",
        neutral: "bg-[#EFECE5] text-[#181D27]",
        outline: "border border-[#DCD8CD] bg-white text-[#525B6D]",
        amber: "bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}
