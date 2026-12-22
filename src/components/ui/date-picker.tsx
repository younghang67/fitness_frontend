"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  X,
} from "lucide-react";
import {
  buildCalendarGrid,
  formatDateTimeValue,
  formatDateValue,
  formatDisplayDate,
  formatDisplayDateTime,
  getNowUtcDateTimeValue,
  getTodayDateValue,
  isDateDisabled,
  MONTH_NAMES,
  MONTH_SHORT_NAMES,
  parseDateTimeValue,
  parseDateValue,
  WEEKDAY_LABELS,
} from "@/lib/date-picker";
import type { ControlSize } from "./input";

export interface DatePickerProps {
  id?: string;
  name?: string;
  mode?: "date" | "datetime";
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  minYear?: number;
  maxYear?: number;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  clearable?: boolean;
  hasError?: boolean;
  size?: ControlSize;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

type CalendarView = "days" | "months" | "years";

const TRIGGER_SIZE_CLASSES: Record<ControlSize, string> = {
  sm: "h-9 rounded-lg px-3 text-xs",
  md: "h-10.5 rounded-xl px-3.5 text-sm",
  lg: "h-12 rounded-xl px-4 text-base",
};

interface PopoverCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function DatePicker({
  id,
  name,
  mode = "date",
  value,
  defaultValue = "",
  onChange,
  min,
  max,
  minYear,
  maxYear,
  placeholder,
  disabled = false,
  required = false,
  clearable,
  hasError = false,
  size = "md",
  className = "",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: DatePickerProps) {
  const generatedId = useId();
  const triggerId = id ?? `datepicker-${generatedId}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const activeYearRef = useRef<HTMLButtonElement>(null);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<CalendarView>("days");
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(1);
  const [todayIso, setTodayIso] = useState("");
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const parsedDateTime = useMemo(
    () => (mode === "datetime" ? parseDateTimeValue(currentValue) : null),
    [currentValue, mode]
  );

  const parsedValue = useMemo(
    () => (mode === "datetime" ? parsedDateTime : parseDateValue(currentValue)),
    [currentValue, mode, parsedDateTime]
  );

  const selectedDateIso = parsedValue
    ? formatDateValue(parsedValue.year, parsedValue.month, parsedValue.day)
    : "";

  const selectedHour: number = parsedDateTime ? parsedDateTime.hour : 12;
  const selectedMinute: number = parsedDateTime ? parsedDateTime.minute : 0;

  const displayLabel = useMemo(() => {
    if (!currentValue) return "";
    return mode === "datetime"
      ? formatDisplayDateTime(currentValue)
      : formatDisplayDate(currentValue);
  }, [currentValue, mode]);

  const resolvedPlaceholder =
    placeholder ?? (mode === "datetime" ? "Select date & time" : "Select date");

  const resolvedMinYear = useMemo(() => {
    if (minYear !== undefined) return minYear;
    const parsedMin = parseDateValue(min);
    return parsedMin ? parsedMin.year : 1900;
  }, [min, minYear]);

  const resolvedMaxYear = useMemo(() => {
    if (maxYear !== undefined) return maxYear;
    const parsedMax = parseDateValue(max);
    if (parsedMax) return parsedMax.year;
    const todayYear = parseDateValue(todayIso)?.year ?? 2026;
    return Math.max(todayYear + 20, viewYear + 10);
  }, [max, maxYear, todayIso, viewYear]);

  const yearOptions = useMemo(() => {
    const years: number[] = [];
    for (let y = resolvedMaxYear; y >= resolvedMinYear; y--) {
      years.push(y);
    }
    return years;
  }, [resolvedMinYear, resolvedMaxYear]);

  const calendarCells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const commitValue = useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onChange?.(nextValue);
    },
    [isControlled, onChange]
  );

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const popoverWidth = Math.min(320, viewportWidth - 16);
    const estimatedHeight = mode === "datetime" ? 448 : 372;

    const spaceBelow = viewportHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const placeAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const left = Math.min(Math.max(8, rect.left), viewportWidth - popoverWidth - 8);

    if (placeAbove) {
      setCoords({ bottom: viewportHeight - rect.top + 6, left, width: popoverWidth });
    } else {
      setCoords({ top: rect.bottom + 6, left, width: popoverWidth });
    }
  }, [mode]);

  const closePopover = useCallback((returnFocus = false) => {
    setOpen(false);
    setView("days");
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openPopover = useCallback(() => {
    if (disabled) return;
    const now = new Date();
    const nowIso = getTodayDateValue(now);
    setTodayIso(nowIso);

    const parsedToday = parseDateValue(nowIso)!;
    const anchor = parsedValue ?? parsedToday;
    setViewYear(anchor.year);
    setViewMonth(anchor.month);
    setView("days");
    updatePosition();
    setOpen(true);
  }, [disabled, parsedValue, updatePosition]);

  // Dismiss on outside click / Escape and keep anchored on scroll/resize
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }
      closePopover(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePopover(true);
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, closePopover, updatePosition]);

  // Scroll active year into center when switching to year view
  useEffect(() => {
    if (open && view === "years") {
      requestAnimationFrame(() => {
        activeYearRef.current?.scrollIntoView({ block: "center" });
      });
    }
  }, [open, view]);

  const goToPrevMonth = () => {
    if (viewMonth === 1) {
      if (viewYear > resolvedMinYear) {
        setViewYear((y) => y - 1);
        setViewMonth(12);
      }
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 12) {
      if (viewYear < resolvedMaxYear) {
        setViewYear((y) => y + 1);
        setViewMonth(1);
      }
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (year: number, month: number, day: number) => {
    const iso = formatDateValue(year, month, day);
    if (isDateDisabled(iso, min, max)) return;

    setViewYear(year);
    setViewMonth(month);

    if (mode === "datetime") {
      const now = new Date();
      const hour = parsedDateTime ? parsedDateTime.hour : now.getUTCHours();
      const minute = parsedDateTime ? parsedDateTime.minute : now.getUTCMinutes();
      commitValue(formatDateTimeValue(year, month, day, hour, minute));
    } else {
      commitValue(iso);
      closePopover(true);
    }
  };

  const handleTimeChange = (nextHour: number, nextMinute: number) => {
    const clampedHour = ((nextHour % 24) + 24) % 24;
    const clampedMinute = ((nextMinute % 60) + 60) % 60;

    const baseDate = parsedValue ?? parseDateValue(todayIso || getTodayDateValue())!;
    commitValue(
      formatDateTimeValue(baseDate.year, baseDate.month, baseDate.day, clampedHour, clampedMinute)
    );
  };

  const handleTodayOrNow = () => {
    const now = new Date();
    if (mode === "datetime") {
      const nowUtc = getNowUtcDateTimeValue(now);
      const parsed = parseDateTimeValue(nowUtc)!;
      const iso = formatDateValue(parsed.year, parsed.month, parsed.day);
      if (isDateDisabled(iso, min, max)) return;
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setView("days");
      commitValue(nowUtc);
    } else {
      const today = getTodayDateValue(now);
      if (isDateDisabled(today, min, max)) return;
      const parsed = parseDateValue(today)!;
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      commitValue(today);
      closePopover(true);
    }
  };

  const canClear = (clearable ?? !required) && !disabled && currentValue !== "";
  const TriggerIcon = mode === "datetime" ? CalendarClock : Calendar;

  return (
    <div className={`relative w-full ${className}`}>
      {name && (
        <input
          type="text"
          name={name}
          value={currentValue}
          onChange={() => {}}
          required={required}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
      )}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        data-invalid={hasError || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        onClick={() => (open ? closePopover(false) : openPopover())}
        className={[
          "flex w-full cursor-pointer items-center justify-between gap-2 border bg-surface text-left shadow-2xs transition-all duration-150 focus:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-60",
          TRIGGER_SIZE_CLASSES[size],
          hasError
            ? open
              ? "border-rose-500 ring-4 ring-rose-500/15"
              : "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-4 focus-visible:ring-rose-500/15"
            : open
              ? "border-accent ring-4 ring-accent/15"
              : "border-border hover:border-slate-300 focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/15 dark:hover:border-slate-700",
        ].join(" ")}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <TriggerIcon
            className={`h-4 w-4 shrink-0 transition-colors ${open ? "text-accent" : "text-muted"}`}
            aria-hidden="true"
          />
          <span
            className={`truncate ${
              displayLabel ? "font-medium text-foreground tabular-nums" : "text-muted/75"
            }`}
          >
            {displayLabel || resolvedPlaceholder}
          </span>
        </span>

        {canClear && (
          <span
            role="button"
            tabIndex={-1}
            aria-label="Clear date"
            onClick={(event) => {
              event.stopPropagation();
              commitValue("");
            }}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={mode === "datetime" ? "Choose date and time" : "Choose date"}
            style={{
              position: "fixed",
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              width: coords.width,
            }}
            className="ui-popover-enter z-50 rounded-2xl border border-border bg-surface p-3.5 shadow-xl shadow-slate-950/12 dark:shadow-slate-950/50"
          >
            {/* Calendar Header */}
            <div className="mb-3 flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={goToPrevMonth}
                disabled={view !== "days"}
                aria-label="Previous month"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setView((v) => (v === "months" ? "days" : "months"))}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-sm font-semibold transition-colors ${
                    view === "months"
                      ? "bg-accent-soft text-accent"
                      : "text-foreground hover:bg-surface-muted"
                  }`}
                >
                  {MONTH_NAMES[viewMonth - 1]}
                </button>
                <button
                  type="button"
                  onClick={() => setView((v) => (v === "years" ? "days" : "years"))}
                  className={`cursor-pointer rounded-lg px-2 py-1 font-mono text-sm font-semibold tabular-nums transition-colors ${
                    view === "years"
                      ? "bg-accent-soft text-accent"
                      : "text-foreground hover:bg-surface-muted"
                  }`}
                >
                  {viewYear}
                </button>
              </div>

              <button
                type="button"
                onClick={goToNextMonth}
                disabled={view !== "days"}
                aria-label="Next month"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Days Grid View */}
            {view === "days" && (
              <div>
                <div className="mb-1.5 grid grid-cols-7 text-center">
                  {WEEKDAY_LABELS.map((dayName) => (
                    <span
                      key={dayName}
                      className="py-1 text-[11px] font-semibold tracking-wide text-muted uppercase"
                    >
                      {dayName}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-0.5">
                  {calendarCells.map((cell) => {
                    const isSelected = cell.iso === selectedDateIso;
                    const isToday = cell.iso === todayIso;
                    const cellDisabled = isDateDisabled(cell.iso, min, max);

                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        disabled={cellDisabled}
                        onClick={() => handleSelectDay(cell.year, cell.month, cell.day)}
                        aria-label={`${MONTH_NAMES[cell.month - 1]} ${cell.day}, ${cell.year}`}
                        aria-pressed={isSelected}
                        className={[
                          "flex h-9 w-full cursor-pointer items-center justify-center rounded-xl font-mono text-xs tabular-nums transition-all duration-150",
                          "focus-visible:outline-2 focus-visible:outline-accent",
                          "disabled:pointer-events-none disabled:opacity-30",
                          isSelected
                            ? "bg-accent font-bold text-accent-foreground shadow-sm shadow-accent/25"
                            : isToday
                              ? "bg-accent-soft font-bold text-accent ring-1 ring-accent/40 hover:bg-accent hover:text-accent-foreground"
                              : cell.isCurrentMonth
                                ? "font-medium text-foreground hover:bg-surface-muted"
                                : "text-muted/45 hover:bg-surface-muted/60 hover:text-muted",
                        ].join(" ")}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Months Grid View */}
            {view === "months" && (
              <div className="grid grid-cols-3 gap-1.5 py-2">
                {MONTH_SHORT_NAMES.map((monthLabel, idx) => {
                  const monthNumber = idx + 1;
                  const isActive = monthNumber === viewMonth;
                  return (
                    <button
                      key={monthLabel}
                      type="button"
                      onClick={() => {
                        setViewMonth(monthNumber);
                        setView("days");
                      }}
                      className={[
                        "cursor-pointer rounded-xl py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-accent font-semibold text-accent-foreground shadow-xs"
                          : "text-foreground hover:bg-surface-muted",
                      ].join(" ")}
                    >
                      {monthLabel}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Years Grid View */}
            {view === "years" && (
              <div className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto py-1 pr-1">
                {yearOptions.map((yr) => {
                  const isActive = yr === viewYear;
                  return (
                    <button
                      key={yr}
                      ref={isActive ? activeYearRef : undefined}
                      type="button"
                      onClick={() => {
                        setViewYear(yr);
                        setView("days");
                      }}
                      className={[
                        "cursor-pointer rounded-xl py-2 font-mono text-xs font-medium tabular-nums transition-colors",
                        isActive
                          ? "bg-accent font-bold text-accent-foreground shadow-xs"
                          : "text-foreground hover:bg-surface-muted",
                      ].join(" ")}
                    >
                      {yr}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Time Controls (datetime mode) */}
            {mode === "datetime" && (
              <div className="mt-3 border-t border-border pt-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Time (24h UTC)
                  </span>
                  <div className="flex items-center gap-1">
                    {[0, 15, 30, 45].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleTimeChange(selectedHour, m)}
                        className={`cursor-pointer rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium transition-colors ${
                          selectedMinute === m && Boolean(currentValue)
                            ? "bg-accent-soft text-accent"
                            : "text-muted hover:bg-surface-muted hover:text-foreground"
                        }`}
                      >
                        :{pad2(m)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Hour Stepper */}
                  <div className="flex items-center justify-between rounded-xl border border-border bg-surface-muted/50 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => handleTimeChange(selectedHour - 1, selectedMinute)}
                      aria-label="Decrease hour"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <div className="text-center">
                      <span className="block font-mono text-sm font-bold text-foreground tabular-nums">
                        {pad2(selectedHour)}
                      </span>
                      <span className="block text-[10px] font-medium text-muted">Hour</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTimeChange(selectedHour + 1, selectedMinute)}
                      aria-label="Increase hour"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Minute Stepper */}
                  <div className="flex items-center justify-between rounded-xl border border-border bg-surface-muted/50 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => handleTimeChange(selectedHour, selectedMinute - 1)}
                      aria-label="Decrease minute"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <div className="text-center">
                      <span className="block font-mono text-sm font-bold text-foreground tabular-nums">
                        {pad2(selectedMinute)}
                      </span>
                      <span className="block text-[10px] font-medium text-muted">Min</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTimeChange(selectedHour, selectedMinute + 1)}
                      aria-label="Increase minute"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Actions */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5">
              <button
                type="button"
                onClick={handleTodayOrNow}
                className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent-soft"
              >
                {mode === "datetime" ? "Now (UTC)" : "Today"}
              </button>

              <div className="flex items-center gap-1.5">
                {canClear && (
                  <button
                    type="button"
                    onClick={() => {
                      commitValue("");
                      closePopover(true);
                    }}
                    className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
                {mode === "datetime" && (
                  <button
                    type="button"
                    onClick={() => closePopover(true)}
                    className="cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground transition-colors hover:bg-accent-strong"
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
