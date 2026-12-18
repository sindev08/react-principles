import {
  cloneElement,
  forwardRef,
  isValidElement,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "destructive"
  | "outline"
  | "success"
  | "link";

export type ButtonSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "icon-xs"
  | "icon-sm"
  | "icon"
  | "icon-lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  asChild?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary/90 focus-visible:ring-primary/40",
  secondary:
    "bg-slate-100 text-slate-900 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 focus-visible:ring-slate-400/40",
  ghost:
    "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 focus-visible:ring-slate-400/40",
  destructive:
    "bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 focus-visible:ring-red-500/40",
  outline:
    "border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800/50 focus-visible:ring-slate-400/40",
  success:
    "bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 focus-visible:ring-emerald-500/40",
  link:
    "text-primary underline-offset-4 hover:underline focus-visible:ring-primary/40",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "text-xs px-2.5 py-1 h-6 gap-1",
  sm: "text-xs px-3 py-1.5 h-7 gap-1.5",
  md: "text-sm px-4 py-2 h-9 gap-2",
  lg: "text-base px-6 py-2.5 h-11 gap-2",
  "icon-xs": "h-6 w-6 p-0 [&_svg]:size-3.5",
  "icon-sm": "h-7 w-7 p-0 [&_svg]:size-4",
  icon: "h-9 w-9 p-0 [&_svg]:size-4",
  "icon-lg": "h-11 w-11 p-0 [&_svg]:size-5",
};

function Spinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin shrink-0"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function ButtonRoot(
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      asChild = false,
      disabled,
      children,
      className,
      ...props
    },
    ref,
  ) {
    const buttonClassName = cn(
      "inline-flex items-center justify-center font-semibold rounded-lg transition-all",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0",
      "focus-visible:outline-hidden focus-visible:ring-2",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      variant !== "link" && "active:translate-y-px disabled:active:translate-y-0",
      VARIANT_CLASSES[variant],
      SIZE_CLASSES[size],
      className,
    );

    if (asChild && isValidElement(children)) {
      const child = children as ReactElement<{ className?: string }>;

      return cloneElement(child, {
        ...props,
        className: cn(buttonClassName, child.props.className),
      });
    }

    return (
      <button
        ref={ref}
        {...props}
        disabled={disabled || isLoading}
        className={buttonClassName}
      >
        {isLoading && <Spinner />}
        {children}
      </button>
    );
  },
);
