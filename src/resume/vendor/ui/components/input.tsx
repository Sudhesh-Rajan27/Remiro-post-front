import { cn } from "@/resume/vendor/utils";
import { forwardRef } from "react";

export type InputProps = {
  hasError?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, hasError = false, style, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      autoComplete="off"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.80)",
        borderColor: hasError ? undefined : "rgba(180, 180, 180, 0.7)",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        ...style,
      }}
      className={cn(
        "flex h-9 w-full rounded-lg border-2 px-3 py-0.5 !text-sm ring-0 ring-offset-transparent transition-all [appearance:textfield] text-foreground placeholder:text-foreground placeholder:opacity-60 hover:shadow-lg focus:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        "file:border-0 file:bg-transparent file:pt-1 file:text-sm file:font-medium file:text-primary",
        hasError ? "border-error" : "",
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = "Input";
