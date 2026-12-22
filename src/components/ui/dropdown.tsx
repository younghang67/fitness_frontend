"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import type { ControlSize } from "./input";

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface DropdownProps {
  id?: string;
  name?: string;
  options: readonly DropdownOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  hasError?: boolean;
  size?: ControlSize;
  leadingIcon?: ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  clearable?: boolean;
  emptyText?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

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
  placement: "bottom" | "top";
}

export function Dropdown({
  id,
  name,
  options,
  value,
  defaultValue = "",
  onChange,
  placeholder = "Select an option...",
  disabled = false,
  required = false,
  hasError = false,
  size = "md",
  leadingIcon,
  searchable = false,
  searchPlaceholder = "Search options...",
  clearable = false,
  emptyText = "No matching options",
  className = "",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: DropdownProps) {
  const generatedId = useId();
  const triggerId = id ?? `dropdown-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === currentValue),
    [options, currentValue]
  );

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim()) {
      return options;
    }
    const q = searchQuery.trim().toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.description?.toLowerCase().includes(q) ||
        opt.badge?.toLowerCase().includes(q)
    );
  }, [options, searchable, searchQuery]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const estimatedHeight = Math.min(options.length * 46 + (searchable ? 56 : 16), 312);
    const spaceBelow = viewportHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const placement: "bottom" | "top" =
      spaceBelow < estimatedHeight && spaceAbove > spaceBelow ? "top" : "bottom";

    const desiredWidth = Math.max(rect.width, 200);
    const maxWidth = viewportWidth - 16;
    const width = Math.min(desiredWidth, maxWidth);
    const left = Math.min(Math.max(8, rect.left), viewportWidth - width - 8);

    if (placement === "bottom") {
      setCoords({ top: rect.bottom + 6, left, width, placement });
    } else {
      setCoords({ bottom: viewportHeight - rect.top + 6, left, width, placement });
    }
  }, [options.length, searchable]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setSearchQuery("");
    setHighlightedIndex(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openMenu = useCallback(() => {
    if (disabled) return;
    updatePosition();
    const selectedIdx = options.findIndex((opt) => opt.value === currentValue && !opt.disabled);
    const firstEnabledIdx = options.findIndex((opt) => !opt.disabled);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : firstEnabledIdx);
    setOpen(true);
  }, [currentValue, disabled, options, updatePosition]);

  const selectOption = useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onChange?.(nextValue);
      closeMenu(true);
    },
    [closeMenu, isControlled, onChange]
  );

  // Focus search input when opening searchable menu
  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [open, searchable]);

  // Keep popover anchored on scroll/resize and dismiss on outside click
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) {
        return;
      }
      closeMenu(false);
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, closeMenu, updatePosition]);

  // Keep highlighted option scrolled into view
  useEffect(() => {
    if (!open || highlightedIndex < 0) return;
    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, highlightedIndex]);

  const moveHighlight = (direction: 1 | -1) => {
    if (filteredOptions.length === 0) return;
    let next = highlightedIndex;
    for (let i = 0; i < filteredOptions.length; i++) {
      next = (next + direction + filteredOptions.length) % filteredOptions.length;
      if (!filteredOptions[next]?.disabled) {
        setHighlightedIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;

    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "Escape":
        event.preventDefault();
        closeMenu(true);
        break;
      case "ArrowDown":
        event.preventDefault();
        moveHighlight(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveHighlight(-1);
        break;
      case "Home": {
        event.preventDefault();
        const first = filteredOptions.findIndex((o) => !o.disabled);
        if (first >= 0) setHighlightedIndex(first);
        break;
      }
      case "End": {
        event.preventDefault();
        for (let i = filteredOptions.length - 1; i >= 0; i--) {
          if (!filteredOptions[i]?.disabled) {
            setHighlightedIndex(i);
            break;
          }
        }
        break;
      }
      case "Enter": {
        event.preventDefault();
        const targetOption = filteredOptions[highlightedIndex];
        if (targetOption && !targetOption.disabled) {
          selectOption(targetOption.value);
        }
        break;
      }
      case "Tab":
        closeMenu(false);
        break;
    }
  };

  const showClear = clearable && !disabled && currentValue !== "";
  const isPlaceholderState = !selectedOption || selectedOption.value === "";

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
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={
          open && highlightedIndex >= 0 && filteredOptions[highlightedIndex]
            ? `${listboxId}-opt-${highlightedIndex}`
            : undefined
        }
        aria-invalid={hasError || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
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
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {leadingIcon && (
            <span className={`shrink-0 transition-colors ${open ? "text-accent" : "text-muted"}`}>
              {leadingIcon}
            </span>
          )}
          <span
            className={`truncate ${
              isPlaceholderState ? "text-muted" : "font-medium text-foreground"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.badge && (
            <span className="shrink-0 rounded-md bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] font-semibold text-accent">
              {selectedOption.badge}
            </span>
          )}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {showClear && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(event) => {
                event.stopPropagation();
                selectOption("");
              }}
              className="flex h-5 w-5 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-muted transition-transform duration-150 ${
              open ? "rotate-180 text-accent" : ""
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            style={{
              position: "fixed",
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              width: coords.width,
            }}
            className="ui-popover-enter z-50 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-slate-950/12 dark:shadow-slate-950/50"
          >
            {searchable && (
              <div className="border-b border-border p-2">
                <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted/60 px-2.5 py-1.5 focus-within:border-accent focus-within:bg-surface">
                  <Search className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(event) => {
                      setSearchQuery(event.target.value);
                      setHighlightedIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={searchPlaceholder}
                    className="w-full bg-transparent text-xs text-foreground placeholder:text-muted/70 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear filter"
                      className="cursor-pointer rounded p-0.5 text-muted hover:text-foreground"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div
              id={listboxId}
              role="listbox"
              aria-labelledby={ariaLabelledBy}
              aria-label={ariaLabel}
              className="max-h-64 overflow-y-auto p-1.5"
            >
              {filteredOptions.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted">{emptyText}</p>
              ) : (
                filteredOptions.map((option, idx) => {
                  const isSelected = option.value === currentValue;
                  const isHighlighted = idx === highlightedIndex;

                  return (
                    <button
                      key={`${option.value}-${idx}`}
                      ref={(node) => {
                        optionRefs.current[idx] = node;
                      }}
                      id={`${listboxId}-opt-${idx}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={option.disabled}
                      onMouseEnter={() => {
                        if (!option.disabled) setHighlightedIndex(idx);
                      }}
                      onClick={() => {
                        if (!option.disabled) selectOption(option.value);
                      }}
                      className={[
                        "flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors",
                        "disabled:cursor-not-allowed disabled:opacity-45",
                        isSelected
                          ? "bg-accent-soft text-foreground"
                          : isHighlighted
                            ? "bg-surface-muted text-foreground"
                            : "text-foreground hover:bg-surface-muted/70",
                      ].join(" ")}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`truncate text-sm ${
                              isSelected ? "font-semibold text-accent" : "font-medium"
                            }`}
                          >
                            {option.label}
                          </span>
                          {option.badge && (
                            <span className="shrink-0 rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted">
                              {option.badge}
                            </span>
                          )}
                        </div>
                        {option.description && (
                          <p className="mt-0.5 text-xs leading-snug text-muted">
                            {option.description}
                          </p>
                        )}
                      </div>

                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        {isSelected && <Check className="h-4 w-4 text-accent" aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
