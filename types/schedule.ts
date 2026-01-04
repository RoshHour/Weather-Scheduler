/**
 * Schedule type definitions for weekday and day-part selection
 */

export type Weekday =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export type DayPart = "MORNING" | "AFTERNOON" | "EVENING";

export interface DayPartConfig {
  label: string;
  /** Start hour (inclusive, 24-hour format) */
  startHour: number;
  /** End hour (exclusive, 24-hour format) */
  endHour: number;
}

export interface ScheduleDates {
  /** The upcoming occurrence of the selected weekday */
  thisWeekday: Date;
  /** The following week's occurrence */
  nextWeekday: Date;
}

export interface ScheduleRequest {
  weekday: Weekday;
  dayPart: DayPart;
  /** Week offset: -2 to +2 */
  weekOffset: number;
  /** IANA timezone for calculations */
  timezone: string;
}
