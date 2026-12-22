"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Loader2, User as UserIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/form-fields";
import type { UserAutocompleteItem } from "@/types/api";

export function UserAutocompleteInput({
  id,
  initialUserId,
  initialValue = "",
  placeholder = "Filter by member name...",
  onSelectUser,
  onClear,
  onValueChange,
}: {
  id: string;
  initialUserId?: number;
  initialValue?: string;
  placeholder?: string;
  onSelectUser: (user: UserAutocompleteItem) => void;
  onClear: () => void;
  onValueChange?: (value: string, selectedUserId: number | undefined) => void;
}) {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inputValue, setInputValue] = useState(initialValue);
  const [selectedUserId, setSelectedUserId] = useState<number | undefined>(initialUserId);
  const [suggestions, setSuggestions] = useState<UserAutocompleteItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Close popover on outside click
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Debounced fetch from /api/admin/users/autocomplete (proxies GET /api/v1/users/autocomplete)
  useEffect(() => {
    if (!open) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "10" });
        const trimmed = inputValue.trim();
        if (trimmed) {
          params.set("search", trimmed);
        }

        const res = await fetch(`/api/admin/users/autocomplete?${params.toString()}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          setSuggestions([]);
          return;
        }
        const json = (await res.json()) as { data?: UserAutocompleteItem[] };
        setSuggestions(Array.isArray(json.data) ? json.data : []);
        setActiveIndex(-1);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [inputValue, open]);

  const handleSelect = (item: UserAutocompleteItem) => {
    setInputValue(item.name);
    setSelectedUserId(item.id);
    setOpen(false);
    setActiveIndex(-1);
    onValueChange?.(item.name, item.id);
    onSelectUser(item);
  };

  const handleClear = () => {
    setInputValue("");
    setSelectedUserId(undefined);
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
    onValueChange?.("", undefined);
    onClear();
  };

  const handleInputChange = (next: string) => {
    setInputValue(next);
    setSelectedUserId(undefined);
    setOpen(true);
    onValueChange?.(next, undefined);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) {
      if (event.key === "ArrowDown") {
        setOpen(true);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (event.key === "Enter" && activeIndex >= 0 && suggestions[activeIndex]) {
      event.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <input type="hidden" name="user_id" value={selectedUserId ? String(selectedUserId) : ""} />
      <Input
        id={id}
        name="user_name"
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          activeIndex >= 0 && suggestions[activeIndex]
            ? `${listboxId}-option-${suggestions[activeIndex].id}`
            : undefined
        }
        value={inputValue}
        onFocus={() => setOpen(true)}
        onChange={(e) => handleInputChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        leadingIcon={<UserIcon className="h-4 w-4" aria-hidden="true" />}
        trailingIcon={
          loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted" aria-hidden="true" />
          ) : null
        }
        clearable={!loading && Boolean(inputValue || selectedUserId)}
        onClear={handleClear}
      />

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Matching members"
          className="ui-popover-enter absolute z-30 mt-1.5 max-h-64 w-full overflow-y-auto rounded-2xl border border-border bg-surface p-1.5 shadow-xl shadow-slate-950/12 dark:shadow-slate-950/50"
        >
          {loading && suggestions.length === 0 ? (
            <li className="px-3 py-2.5 text-xs text-muted">Searching members...</li>
          ) : suggestions.length === 0 ? (
            <li className="px-3 py-2.5 text-xs text-muted">
              No matching users found. Press Filter to search by typed name.
            </li>
          ) : (
            suggestions.map((item, idx) => {
              const isHighlighted = idx === activeIndex;
              const isSelected = selectedUserId === item.id;

              return (
                <li
                  key={item.id}
                  id={`${listboxId}-option-${item.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    handleSelect(item);
                  }}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? "bg-accent-soft text-foreground"
                      : isHighlighted
                        ? "bg-surface-muted text-foreground"
                        : "text-foreground hover:bg-surface-muted/70"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate ${
                        isSelected ? "font-semibold text-accent" : "font-semibold text-foreground"
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="truncate text-[11px] text-muted">
                      #{item.id} · {item.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {!item.is_active && <Badge tone="rose">Deactivated</Badge>}
                    {isSelected && <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />}
                  </div>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
