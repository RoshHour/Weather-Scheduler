/**
 * Visual Crossing Data Mapper
 *
 * Transforms raw Visual Crossing API data into frontend-ready weather cards.
 * Filters hourly data by day-part windows and aggregates metrics.
 */

import { format } from "date-fns";
import {
  VisualCrossingResponse,
  VisualCrossingDay,
  VisualCrossingHour,
  WeatherCard,
  WeatherSummary,
  WeatherChartData,
} from "@/types/weather";
import { DayPart, Weekday } from "@/types/schedule";
import { DAY_PART_CONFIG, NO_RAIN_THRESHOLD, WEEKDAYS } from "@/lib/constants";

/**
 * Filter hourly data by day-part window
 *
 * @param hours - Array of hourly weather data
 * @param dayPart - Part of day (MORNING, AFTERNOON, EVENING)
 * @returns Filtered array of hourly data within the window
 */
export function filterHoursByDayPart(
  hours: VisualCrossingHour[],
  dayPart: DayPart
): VisualCrossingHour[] {
  const config = DAY_PART_CONFIG[dayPart];

  if (!hours) {
    return [];
  }

  return hours.filter((hour) => {
    // Parse hour from datetime string (format: "HH:mm:ss")
    const hourNum = parseInt(hour.datetime.split(":")[0], 10);

    // Check if hour is within the window (inclusive start, exclusive end)
    return hourNum >= config.startHour && hourNum < config.endHour;
  });
}

/**
 * Calculate mode (most common value) from an array
 *
 * @param values - Array of values
 * @returns Most common value, or first value if tie
 */
function calculateMode<T>(values: T[]): T {
  if (values.length === 0) {
    throw new Error("Cannot calculate mode of empty array");
  }

  const counts = new Map<T, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) || 0) + 1);
  }

  let maxCount = 0;
  let modeValue = values[0];

  for (const [value, count] of counts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      modeValue = value;
    }
  }

  return modeValue;
}

/**
 * Aggregate hourly data into weather summary
 *
 * @param hours - Filtered hourly data for the day-part window
 * @returns Weather summary with aggregated metrics
 */
export function aggregateWeatherSummary(
  hours: VisualCrossingHour[]
): WeatherSummary {
  if (hours.length === 0) {
    throw new Error("Cannot aggregate empty hourly data");
  }

  // Calculate average temperature (rounded)
  const avgTemp = Math.round(
    hours.reduce((sum, h) => sum + h.temp, 0) / hours.length
  );

  // Calculate average wind speed (rounded)
  const avgWind = Math.round(
    hours.reduce((sum, h) => sum + h.windspeed, 0) / hours.length
  );

  // Calculate maximum precipitation probability
  const maxPrecipProb = Math.max(...hours.map((h) => h.precipprob));

  // Generate precipitation text
  const precipText =
    maxPrecipProb < NO_RAIN_THRESHOLD
      ? "no rain"
      : `${Math.round(maxPrecipProb)}% chance rain`;

  // Find mode (most common) icon
  const modeIcon = calculateMode(hours.map((h) => h.icon));

  // Find mode conditions text
  const modeConditions = calculateMode(hours.map((h) => h.conditions));

  return {
    conditions: modeConditions,
    temp: avgTemp,
    icon: modeIcon,
    windSpeed: avgWind,
    precipProb: Math.round(maxPrecipProb),
    precipText,
  };
}

/**
 * Convert 24-hour time to 12-hour format with am/pm
 *
 * @param time24 - Time in HH:mm format
 * @returns Time in h:mm am/pm format
 */
function formatTimeTo12Hour(time24: string): string {
  const [hourStr] = time24.split(":");
  const hour = parseInt(hourStr, 10);

  const period = hour >= 12 ? "pm" : "am";
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

  return `${hour12} ${period}`;
}

/**
 * Build chart data from hourly data
 *
 * @param hours - Filtered hourly data for the day-part window
 * @returns Chart data with times and series
 */
export function buildChartData(
  hours: VisualCrossingHour[]
): WeatherChartData {
  if (hours.length === 0) {
    throw new Error("Cannot build chart from empty hourly data");
  }

  // Extract time labels (format: "h am/pm")
  const times = hours.map((h) => formatTimeTo12Hour(h.datetime.substring(0, 5)));

  // Extract series data
  const temp = hours.map((h) => Math.round(h.temp));
  const windspeed = hours.map((h) => Math.round(h.windspeed));
  const precipprob = hours.map((h) => Math.round(h.precipprob));

  return {
    times,
    series: {
      temp,
      windspeed,
      precipprob,
    },
  };
}

/**
 * Map Visual Crossing response to frontend weather cards
 *
 * @param vcResponse - Raw Visual Crossing API response
 * @param dayPart - Part of day to filter
 * @param weekday - Selected weekday
 * @param thisWeekdayDate - Date object for "This {Weekday}"
 * @param nextWeekdayDate - Date object for "Next {Weekday}"
 * @returns Array of two weather cards [THIS, NEXT]
 */
export function mapToWeatherCards(
  vcResponse: VisualCrossingResponse,
  dayPart: DayPart,
  weekday: Weekday,
  thisWeekdayDate: Date,
  nextWeekdayDate: Date
): [WeatherCard, WeatherCard] {
  // Format dates for lookup (YYYY-MM-DD)
  const thisDateStr = format(thisWeekdayDate, "yyyy-MM-dd");
  const nextDateStr = format(nextWeekdayDate, "yyyy-MM-dd");

  // Find matching days in Visual Crossing response
  const thisDay = vcResponse.days.find((d) => d.datetime === thisDateStr);
  const nextDay = vcResponse.days.find((d) => d.datetime === nextDateStr);

  if (!thisDay || !nextDay) {
    throw new Error(
      `Visual Crossing response missing required dates: ${thisDateStr}, ${nextDateStr}`
    );
  }

  // Helper to build a single card
  const buildCard = (
    day: VisualCrossingDay,
    date: Date,
    kind: "THIS" | "NEXT"
  ): WeatherCard => {
    // Format title (needed for both success and error states)
    const dayOfMonth = date.getDate();
    const ordinal = getOrdinalSuffix(dayOfMonth);
    const weekdayLabel = WEEKDAYS[weekday].label;
    const prefix = kind === "THIS" ? "This" : "Next";
    const title = `${prefix} ${weekdayLabel} the ${dayOfMonth}${ordinal}`;

    // Filter hours by day-part
    const filteredHours = filterHoursByDayPart(day.hours, dayPart);

    if (filteredHours.length === 0) {
      // Return error card instead of throwing
      return {
        kind,
        dateISO: day.datetime,
        title,
        dayPart,
        hasError: true,
        errorMessage: "No weather data available for this day",
      };
    }

    // Aggregate summary
    const summary = aggregateWeatherSummary(filteredHours);

    // Build chart data
    const chart = buildChartData(filteredHours);

    return {
      kind,
      dateISO: day.datetime,
      title,
      summary,
      chart,
      dayPart,
      hasError: false,
    };
  };

  // Build both cards
  const thisCard = buildCard(thisDay, thisWeekdayDate, "THIS");
  const nextCard = buildCard(nextDay, nextWeekdayDate, "NEXT");

  return [thisCard, nextCard];
}

/**
 * Get ordinal suffix for a day (helper function)
 *
 * @param day - Day of month (1-31)
 * @returns Ordinal suffix (st, nd, rd, th)
 */
function getOrdinalSuffix(day: number): string {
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
