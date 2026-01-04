/**
 * Application-wide constants
 */

import { DayPart, DayPartConfig, Weekday } from "@/types/schedule";
import { Location } from "@/types/location";

/**
 * Day part configurations defining time windows
 */
export const DAY_PART_CONFIG: Record<DayPart, DayPartConfig> = {
  MORNING: {
    label: "Morning",
    startHour: 8,
    endHour: 12,
  },
  AFTERNOON: {
    label: "Afternoon",
    startHour: 12,
    endHour: 17,
  },
  EVENING: {
    label: "Evening",
    startHour: 17,
    endHour: 21,
  },
};

/**
 * Weekday configurations
 */
export const WEEKDAYS: Record<Weekday, { label: string; dayIndex: number }> = {
  SUNDAY: { label: "Sunday", dayIndex: 0 },
  MONDAY: { label: "Monday", dayIndex: 1 },
  TUESDAY: { label: "Tuesday", dayIndex: 2 },
  WEDNESDAY: { label: "Wednesday", dayIndex: 3 },
  THURSDAY: { label: "Thursday", dayIndex: 4 },
  FRIDAY: { label: "Friday", dayIndex: 5 },
  SATURDAY: { label: "Saturday", dayIndex: 6 },
};

/**
 * Default fallback location (New York, NY)
 */
export const DEFAULT_LOCATION: Location = {
  label: "New York, NY, USA",
  lat: 40.7128,
  lon: -74.006,
  timezone: "America/New_York",
};

/**
 * Week offset limits
 */
export const MIN_WEEK_OFFSET = -2;
export const MAX_WEEK_OFFSET = 2;

/**
 * Precipitation probability threshold for "no rain" display
 */
export const NO_RAIN_THRESHOLD = 5;

/**
 * Autocomplete debounce delay in milliseconds
 */
export const AUTOCOMPLETE_DEBOUNCE_MS = 300;

/**
 * Minimum characters required to trigger autocomplete
 */
export const AUTOCOMPLETE_MIN_CHARS = 3;

/**
 * Visual Crossing API configuration
 */
export const VISUAL_CROSSING_BASE_URL =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

export const VISUAL_CROSSING_ELEMENTS = [
  "datetime",
  "temp",
  "windspeed",
  "precipprob",
  "icon",
  "conditions",
].join(",");

/**
 * IP Geolocation API
 */
export const IP_GEO_API_URL = "https://ipapi.co/json/";

/**
 * Chart metric identifiers
 */
export const CHART_METRICS = {
  TEMPERATURE: "temp",
  WIND: "windspeed",
  PRECIPITATION: "precipprob",
} as const;

/**
 * Unit group options
 */
export const UNIT_GROUPS = {
  US: "us", // Fahrenheit, mph
  METRIC: "metric", // Celsius, km/h
} as const;
