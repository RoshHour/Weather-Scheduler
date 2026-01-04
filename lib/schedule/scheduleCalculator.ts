/**
 * Schedule Calculator
 *
 * Calculates "This {Weekday}" and "Next {Weekday}" dates in a given timezone
 * with support for week offsets (-2 to +2).
 */

import { toZonedTime } from "date-fns-tz";
import { addWeeks, nextDay, getDay, addDays, format } from "date-fns";
import { Weekday, ScheduleDates } from "@/types/schedule";
import { WEEKDAYS } from "@/lib/constants";

/**
 * Calculate the upcoming occurrence of a weekday and the following week
 *
 * Rules:
 * - If today is the selected weekday, "This {Weekday}" is today
 * - Otherwise, "This {Weekday}" is the next occurrence of that weekday
 * - "Next {Weekday}" is always 7 days after "This {Weekday}"
 * - weekOffset shifts both dates by N weeks (-2 to +2)
 *
 * @param weekday - Target weekday (MONDAY-SUNDAY)
 * @param weekOffset - Week offset (-2 to +2)
 * @param timezone - IANA timezone identifier (e.g., "America/Los_Angeles")
 * @returns Object with thisWeekday and nextWeekday as Date objects
 */
export function calculateScheduleDates(
  weekday: Weekday,
  weekOffset: number,
  timezone: string
): ScheduleDates {
  // Get current time in the target timezone
  const nowUTC = new Date();
  const nowInTz = toZonedTime(nowUTC, timezone);

  // Get the target weekday index (0 = Sunday, 6 = Saturday)
  const targetDayIndex = WEEKDAYS[weekday].dayIndex;
  const currentDayIndex = getDay(nowInTz);

  // Calculate "This {Weekday}"
  let baseDate: Date;

  if (currentDayIndex === targetDayIndex) {
    // Today is the selected weekday, so "This {Weekday}" is today
    baseDate = nowInTz;
  } else {
    // Find the next occurrence of the target weekday
    // nextDay returns the next occurrence (not including today)
    // Convert number to Day enum (0 = Sunday, 1 = Monday, etc.)
    baseDate = nextDay(nowInTz, targetDayIndex as 0 | 1 | 2 | 3 | 4 | 5 | 6);
  }

  // Apply week offset
  const thisWeekday = addWeeks(baseDate, weekOffset);

  // Calculate "Next {Weekday}" (always 7 days after "This {Weekday}")
  const nextWeekday = addDays(thisWeekday, 7);

  return {
    thisWeekday,
    nextWeekday,
  };
}

/**
 * Format a Date for Visual Crossing API (YYYY-MM-DD)
 *
 * @param date - Date object
 * @returns Date string in YYYY-MM-DD format
 */
export function formatDateForAPI(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/**
 * Get ordinal suffix for a day (1st, 2nd, 3rd, 4th, etc.)
 *
 * @param day - Day of month (1-31)
 * @returns Ordinal suffix (st, nd, rd, th)
 */
export function getOrdinalSuffix(day: number): string {
  if (day > 3 && day < 21) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

/**
 * Format title for weather card (e.g., "This Friday the 15th")
 *
 * @param date - Date object
 * @param weekday - Weekday name
 * @param kind - "THIS" or "NEXT"
 * @returns Formatted title string
 */
export function formatCardTitle(
  date: Date,
  weekday: Weekday,
  kind: "THIS" | "NEXT"
): string {
  const dayOfMonth = date.getDate();
  const ordinal = getOrdinalSuffix(dayOfMonth);
  const weekdayLabel = WEEKDAYS[weekday].label;
  const prefix = kind === "THIS" ? "This" : "Next";

  return `${prefix} ${weekdayLabel} the ${dayOfMonth}${ordinal}`;
}
