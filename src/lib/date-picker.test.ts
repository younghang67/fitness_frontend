import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCalendarGrid,
  formatDateTimeValue,
  formatDateValue,
  formatDisplayDate,
  formatDisplayDateTime,
  getDaysInMonth,
  getNowUtcDateTimeValue,
  isDateDisabled,
  parseDateTimeValue,
  parseDateValue,
} from "./date-picker.ts";

describe("date-picker utilities", () => {
  it("parses valid calendar dates and rejects invalid ones", () => {
    assert.deepEqual(parseDateValue("2024-02-29"), { year: 2024, month: 2, day: 29 });
    assert.equal(parseDateValue("2025-02-29"), null);
    assert.equal(parseDateValue("2026-13-01"), null);
    assert.equal(parseDateValue("not-a-date"), null);
    assert.equal(parseDateValue(""), null);
  });

  it("parses datetime-local values accurately", () => {
    assert.deepEqual(parseDateTimeValue("2026-12-22T14:35"), {
      year: 2026,
      month: 12,
      day: 22,
      hour: 14,
      minute: 35,
    });
    assert.deepEqual(parseDateTimeValue("2026-12-22"), {
      year: 2026,
      month: 12,
      day: 22,
      hour: 0,
      minute: 0,
    });
    assert.equal(parseDateTimeValue("2026-12-22T25:00"), null);
    assert.equal(parseDateTimeValue("2026-12-22T12:60"), null);
  });

  it("formats ISO and human-readable date and datetime values", () => {
    assert.equal(formatDateValue(2026, 4, 7), "2026-04-07");
    assert.equal(formatDateTimeValue(2026, 4, 7, 9, 5), "2026-04-07T09:05");
    assert.equal(formatDisplayDate("2026-12-22"), "Dec 22, 2026");
    assert.equal(formatDisplayDateTime("2026-12-22T08:05"), "Dec 22, 2026 · 08:05");
  });

  it("handles leap years in getDaysInMonth", () => {
    assert.equal(getDaysInMonth(2024, 2), 29);
    assert.equal(getDaysInMonth(2026, 2), 28);
    assert.equal(getDaysInMonth(2000, 2), 29);
    assert.equal(getDaysInMonth(1900, 2), 28);
  });

  it("builds a fixed 42-day calendar grid with leading and trailing days", () => {
    const grid = buildCalendarGrid(2026, 12); // Dec 1, 2026 is Tuesday (weekday 2)
    assert.equal(grid.length, 42);
    assert.equal(grid[0]?.iso, "2026-11-29");
    assert.equal(grid[0]?.isCurrentMonth, false);
    assert.equal(grid[2]?.iso, "2026-12-01");
    assert.equal(grid[2]?.isCurrentMonth, true);
    assert.equal(grid[32]?.iso, "2026-12-31");
    assert.equal(grid[32]?.isCurrentMonth, true);
    assert.equal(grid[33]?.iso, "2027-01-01");
    assert.equal(grid[33]?.isCurrentMonth, false);
  });

  it("enforces min and max date boundaries", () => {
    assert.equal(isDateDisabled("1900-01-01", "1900-01-02"), true);
    assert.equal(isDateDisabled("1900-01-02", "1900-01-02"), false);
    assert.equal(isDateDisabled("2026-12-23", undefined, "2026-12-22"), true);
    assert.equal(isDateDisabled("2026-12-22", "2026-01-01", "2026-12-22"), false);
  });

  it("formats UTC datetime for Now helper", () => {
    const sample = new Date(Date.UTC(2026, 11, 22, 7, 3));
    assert.equal(getNowUtcDateTimeValue(sample), "2026-12-22T07:03");
  });
});
