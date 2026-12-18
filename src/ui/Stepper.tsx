"use client";

import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type StepperOrientation = "vertical" | "horizontal";
export type StepperSize = "sm" | "md" | "lg";
export type StepperStepStatus = "completed" | "in_progress" | "pending" | "error";

export interface StepperStep {
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  optional?: boolean;
  status?: StepperStepStatus;
  meta?: ReactNode;
}

export interface StepperProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  steps: StepperStep[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
  orientation?: StepperOrientation;
  size?: StepperSize;
  allowClickUpcoming?: boolean;
  showProgressHeader?: boolean;
  headerTitle?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<
  StepperSize,
  {
    circle: string;
    checkIcon: string;
    title: string;
    description: string;
    verticalRow: string;
    verticalConnectorMargin: string;
    horizontalConnectorTop: string;
  }
> = {
  sm: {
    circle: "h-6 w-6 text-xs",
    checkIcon: "h-3.5 w-3.5",
    title: "text-xs",
    description: "text-[11px]",
    verticalRow: "gap-2.5 p-2",
    verticalConnectorMargin: "ml-5",
    horizontalConnectorTop: "mt-3",
  },
  md: {
    circle: "h-8 w-8 text-xs",
    checkIcon: "h-4 w-4",
    title: "text-sm",
    description: "text-xs",
    verticalRow: "gap-3 p-3",
    verticalConnectorMargin: "ml-7",
    horizontalConnectorTop: "mt-4",
  },
  lg: {
    circle: "h-10 w-10 text-sm",
    checkIcon: "h-5 w-5",
    title: "text-base",
    description: "text-xs",
    verticalRow: "gap-3.5 p-3.5",
    verticalConnectorMargin: "ml-8",
    horizontalConnectorTop: "mt-5",
  },
};

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 8.5L6.5 11.5L12.5 4.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ErrorIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 4.25V8.75M8 11.5V11.75"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface ResolvedStepState {
  isCompleted: boolean;
  isInProgress: boolean;
  isError: boolean;
  isUpcoming: boolean;
  isCurrent: boolean;
}

function resolveStepState(
  step: StepperStep,
  index: number,
  currentStep: number,
): ResolvedStepState {
  if (step.status !== undefined) {
    const isCompleted = step.status === "completed";
    const isInProgress = step.status === "in_progress";
    const isError = step.status === "error";
    const isUpcoming = step.status === "pending";
    const isCurrent = isInProgress || (isError && index === currentStep);

    return { isCompleted, isInProgress, isError, isUpcoming, isCurrent };
  }

  const isCompleted = index < currentStep;
  const isCurrent = index === currentStep;
  const isUpcoming = index > currentStep;

  return {
    isCompleted,
    isInProgress: false,
    isError: false,
    isUpcoming,
    isCurrent,
  };
}

function StepIndicator({
  step,
  index,
  state,
  circleClass,
  iconClass,
}: {
  step: StepperStep;
  index: number;
  state: ResolvedStepState;
  circleClass: string;
  iconClass: string;
}) {
  const { isCompleted, isInProgress, isError, isUpcoming, isCurrent } = state;

  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full font-bold transition-all",
        circleClass,
        isCompleted && "bg-emerald-500 text-white",
        isError &&
          "border-2 border-red-500 bg-red-50 text-red-600 ring-4 ring-red-500/15 dark:border-red-500 dark:bg-red-950/40 dark:text-red-400",
        !isError &&
          (isCurrent || isInProgress) &&
          "bg-primary text-white ring-4 ring-primary/15",
        isUpcoming &&
          "border border-slate-200 bg-slate-50 text-slate-500 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-400",
      )}
    >
      {isInProgress && (
        <span
          aria-hidden="true"
          data-stepper-pulse="true"
          className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-white bg-primary dark:border-[#161b22]" />
        </span>
      )}
      {isCompleted ? (
        <CheckIcon className={iconClass} />
      ) : isError ? (
        step.icon ?? <ErrorIcon className={iconClass} />
      ) : (
        step.icon ?? <span>{index + 1}</span>
      )}
    </span>
  );
}

function renderStepMeta(meta: ReactNode, orientation: StepperOrientation) {
  if (meta === undefined || meta === null) return null;

  const isPrimitive = typeof meta === "string" || typeof meta === "number";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center",
        orientation === "vertical" && "ml-auto",
        isPrimitive &&
          "rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:bg-[#1f2937] dark:text-slate-300",
      )}
    >
      {meta}
    </span>
  );
}

function getTitleToneClass(state: ResolvedStepState, vertical: boolean) {
  if (state.isError) return "font-semibold text-red-600 dark:text-red-400";
  if (state.isCurrent || state.isInProgress) return "font-semibold text-primary";
  if (state.isCompleted) return "font-semibold text-slate-900 dark:text-white";
  return vertical
    ? "font-medium text-slate-500 dark:text-slate-400"
    : "text-slate-500 dark:text-slate-400";
}

function getConnectorToneClass(state: ResolvedStepState) {
  if (state.isError) return "bg-red-500 dark:bg-red-500/80";
  if (state.isCompleted) return "bg-emerald-500";
  return "bg-slate-200 dark:bg-[#1f2937]";
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  function StepperRoot(
    {
      steps,
      currentStep,
      onStepClick,
      orientation = "horizontal",
      size = "md",
      allowClickUpcoming = false,
      showProgressHeader = false,
      headerTitle = "Progress",
      className,
      ...props
    },
    ref,
  ) {
    const totalSteps = steps.length;
    const clampedStepNumber =
      totalSteps > 0
        ? Math.min(totalSteps, Math.max(1, currentStep + 1))
        : 0;
    const progressPercent =
      totalSteps > 0
        ? Math.min(
            100,
            Math.max(0, Math.round(((currentStep + 1) / totalSteps) * 100)),
          )
        : 0;

    const s = SIZE_CLASSES[size];
    const isInteractive = onStepClick !== undefined;

    return (
      <div
        ref={ref}
        className={cn("flex w-full flex-col", className)}
        {...props}
      >
        {/* Optional Progress Header */}
        {showProgressHeader && totalSteps > 0 && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-[#1f2937] dark:bg-[#161b22]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {headerTitle}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  Step {clampedStepNumber} of {totalSteps}
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary dark:bg-primary/20">
                {progressPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={headerTitle}
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1f2937]"
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Vertical Layout */}
        {orientation === "vertical" ? (
          <nav aria-label="Progress steps" className="flex flex-col">
            <ol className="flex flex-col">
              {steps.map((step, index) => {
                const state = resolveStepState(step, index, currentStep);
                const isStepDisabled = state.isUpcoming && !allowClickUpcoming;

                const indicator = (
                  <StepIndicator
                    step={step}
                    index={index}
                    state={state}
                    circleClass={s.circle}
                    iconClass={s.checkIcon}
                  />
                );

                const textContent = (
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "truncate leading-snug",
                          s.title,
                          getTitleToneClass(state, true),
                        )}
                      >
                        {step.title}
                      </span>
                      {step.optional && (
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-[#1f2937] dark:text-slate-400">
                          Optional
                        </span>
                      )}
                      {renderStepMeta(step.meta, "vertical")}
                    </span>
                    {step.description && (
                      <span
                        className={cn(
                          "mt-0.5 block truncate text-slate-500 dark:text-slate-400",
                          s.description,
                        )}
                      >
                        {step.description}
                      </span>
                    )}
                  </span>
                );

                const rowClasses = cn(
                  "flex w-full items-start rounded-xl border border-transparent text-left transition-all",
                  s.verticalRow,
                  state.isError &&
                    "border-red-200 bg-red-50/70 dark:border-red-900/60 dark:bg-red-950/20",
                  !state.isError &&
                    (state.isCurrent || state.isInProgress) &&
                    "border-primary/30 bg-primary/5 dark:border-primary/40 dark:bg-primary/10",
                  isInteractive &&
                    !isStepDisabled &&
                    !state.isCurrent &&
                    !state.isInProgress &&
                    !state.isError &&
                    "cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161b22]",
                  isInteractive &&
                    !isStepDisabled &&
                    state.isError &&
                    "cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/30",
                  isInteractive &&
                    isStepDisabled &&
                    "cursor-not-allowed opacity-60",
                  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                );

                return (
                  <li key={step.id} className="flex flex-col">
                    {isInteractive ? (
                      <button
                        type="button"
                        disabled={isStepDisabled}
                        aria-current={state.isCurrent ? "step" : undefined}
                        onClick={() => {
                          if (!isStepDisabled) {
                            onStepClick(index);
                          }
                        }}
                        className={rowClasses}
                      >
                        {indicator}
                        {textContent}
                      </button>
                    ) : (
                      <div
                        aria-current={state.isCurrent ? "step" : undefined}
                        className={rowClasses}
                      >
                        {indicator}
                        {textContent}
                      </div>
                    )}

                    {index < totalSteps - 1 && (
                      <div
                        aria-hidden="true"
                        className={cn(
                          "my-0.5 h-3 w-0.5 rounded-full transition-colors",
                          s.verticalConnectorMargin,
                          getConnectorToneClass(state),
                        )}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : (
          /* Horizontal Layout */
          <nav aria-label="Progress steps" className="w-full overflow-x-auto">
            <ol className="flex w-full min-w-max items-start sm:min-w-0">
              {steps.map((step, index) => {
                const state = resolveStepState(step, index, currentStep);
                const isStepDisabled = state.isUpcoming && !allowClickUpcoming;
                const isLast = index === totalSteps - 1;

                const stepNode = (
                  <>
                    <StepIndicator
                      step={step}
                      index={index}
                      state={state}
                      circleClass={s.circle}
                      iconClass={s.checkIcon}
                    />
                    <span className="mt-2 flex flex-col items-center text-center">
                      <span className="flex flex-wrap items-center justify-center gap-1.5">
                        <span
                          className={cn(
                            "font-medium leading-snug",
                            s.title,
                            getTitleToneClass(state, false),
                          )}
                        >
                          {step.title}
                        </span>
                        {renderStepMeta(step.meta, "horizontal")}
                      </span>
                      {step.optional && (
                        <span className="mt-0.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                          Optional
                        </span>
                      )}
                      {step.description && (
                        <span
                          className={cn(
                            "mt-0.5 max-w-[140px] truncate text-slate-500 dark:text-slate-400",
                            s.description,
                          )}
                        >
                          {step.description}
                        </span>
                      )}
                    </span>
                  </>
                );

                const buttonClasses = cn(
                  "flex flex-col items-center rounded-xl px-2 py-1 transition-colors",
                  isInteractive &&
                    !isStepDisabled &&
                    "cursor-pointer hover:bg-slate-50 dark:hover:bg-[#161b22]",
                  isInteractive &&
                    isStepDisabled &&
                    "cursor-not-allowed opacity-60",
                  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                );

                return (
                  <li
                    key={step.id}
                    className={cn(
                      "flex items-start",
                      !isLast ? "flex-1" : "shrink-0",
                    )}
                  >
                    {isInteractive ? (
                      <button
                        type="button"
                        disabled={isStepDisabled}
                        aria-current={state.isCurrent ? "step" : undefined}
                        onClick={() => {
                          if (!isStepDisabled) {
                            onStepClick(index);
                          }
                        }}
                        className={buttonClasses}
                      >
                        {stepNode}
                      </button>
                    ) : (
                      <div
                        aria-current={state.isCurrent ? "step" : undefined}
                        className={buttonClasses}
                      >
                        {stepNode}
                      </div>
                    )}

                    {!isLast && (
                      <div
                        aria-hidden="true"
                        className={cn(
                          "mx-2 h-0.5 min-w-6 flex-1 rounded-full transition-colors",
                          s.horizontalConnectorTop,
                          getConnectorToneClass(state),
                        )}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </div>
    );
  },
);
