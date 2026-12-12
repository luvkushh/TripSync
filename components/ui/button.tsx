import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B132B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2] disabled:pointer-events-none disabled:opacity-45 cursor-pointer active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "bg-[#0B132B] text-white hover:bg-[#162244] shadow-[0_8px_24px_-10px_rgba(11,19,43,0.45)]",
        accent:
          "bg-[#C6F632] text-[#0B132B] hover:bg-[#B4E620] shadow-[0_8px_24px_-10px_rgba(11,19,43,0.22)]",
        secondary:
          "bg-white text-[#181D27] border border-[#E4E0D6] hover:border-[#0B132B]/30 hover:bg-[#FAF9F6] shadow-[0_1px_2px_rgba(11,19,43,0.04)]",
        ghost: "text-[#525B6D] hover:text-[#0B132B] hover:bg-[#EFECE5]/70",
        subtle: "bg-[#EFECE5] text-[#181D27] hover:bg-[#E4E0D6]",
      },
      size: {
        sm: "h-9 px-3.5 text-sm rounded-xl",
        md: "h-11 px-5 text-sm",
        lg: "h-13 px-6 text-base",
        xl: "h-14 px-7 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { buttonVariants };
