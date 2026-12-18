"use client";

import {
  createContext,
  useContext,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "@/shared/utils/cn";

export type CardVariant =
  | "default"
  | "elevated"
  | "flat"
  | "interactive"
  | "glass";
export type CardSize = "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  size?: CardSize;
}

const CardSizeContext = createContext<CardSize>("md");

const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  default:
    "bg-white dark:bg-[#161b22] border border-slate-200 dark:border-[#1f2937]",
  elevated:
    "bg-white dark:bg-[#161b22] border border-slate-200 dark:border-[#1f2937] shadow-lg shadow-slate-200/60 dark:shadow-black/30",
  flat: "bg-slate-50 dark:bg-[#0d1117] border border-transparent",
  interactive:
    "bg-white dark:bg-[#161b22] border border-slate-200 dark:border-[#1f2937] cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 dark:hover:border-primary/50 hover:shadow-md hover:shadow-slate-200/60 dark:hover:shadow-black/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
  glass:
    "bg-white/80 dark:bg-[#161b22]/80 backdrop-blur-md border border-slate-200/80 dark:border-[#1f2937]/80",
};

const CARD_SIZE_CLASSES: Record<
  CardSize,
  { header: string; content: string; footer: string }
> = {
  sm: {
    header: "p-4 pb-2.5",
    content: "px-4 pb-3",
    footer: "px-4 pb-4 flex items-center gap-2",
  },
  md: {
    header: "p-6 pb-4",
    content: "px-6 pb-4",
    footer: "px-6 pb-6 flex items-center gap-3",
  },
  lg: {
    header: "p-8 pb-5",
    content: "px-8 pb-5",
    footer: "px-8 pb-8 flex items-center gap-4",
  },
};

export function Card({
  variant = "default",
  size = "md",
  className,
  children,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ...props
}: CardProps) {
  const isClickable = Boolean(onClick);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (
      !event.defaultPrevented &&
      isClickable &&
      event.currentTarget === event.target &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      event.currentTarget.click();
    }
  }

  return (
    <CardSizeContext.Provider value={size}>
      <div
        role={role ?? (isClickable ? "button" : undefined)}
        tabIndex={tabIndex ?? (isClickable ? 0 : undefined)}
        onClick={onClick}
        onKeyDown={isClickable || onKeyDown ? handleKeyDown : undefined}
        className={cn(
          "rounded-xl",
          CARD_VARIANT_CLASSES[variant],
          isClickable &&
            variant !== "interactive" &&
            "cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CardSizeContext.Provider>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(CardSizeContext);
  return (
    <div className={cn(CARD_SIZE_CLASSES[size].header, className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-base font-bold leading-snug text-slate-900 dark:text-white",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(CardSizeContext);
  return (
    <div className={cn(CARD_SIZE_CLASSES[size].content, className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(CardSizeContext);
  return (
    <div className={cn(CARD_SIZE_CLASSES[size].footer, className)} {...props}>
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Title = CardTitle;
Card.Description = CardDescription;
Card.Content = CardContent;
Card.Footer = CardFooter;
