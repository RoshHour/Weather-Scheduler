/**
 * Weather type definitions for Visual Crossing API and app data structures
 */

import { DayPart, Weekday } from "./schedule";

/**
 * Visual Crossing API response types
 */

export interface VisualCrossingHour {
  datetime: string; // "HH:mm:ss"
  datetimeEpoch: number;
  temp: number;
  windspeed: number;
  precipprob: number;
  icon: string;
  conditions: string;
}

export interface VisualCrossingDay {
  datetime: string; // "YYYY-MM-DD"
  datetimeEpoch: number;
  temp: number;
  windspeed: number;
  precipprob: number;
  icon: string;
  conditions: string;
  hours: VisualCrossingHour[];
}

export interface VisualCrossingResponse {
  queryCost: number;
  latitude: number;
  longitude: number;
  resolvedAddress: string;
  address: string;
  timezone: string;
  tzoffset: number;
  days: VisualCrossingDay[];
}

/**
 * App-specific weather data types (frontend-ready)
 */

export interface WeatherSummary {
  /** Weather condition label (e.g., "Sunny", "Partly Cloudy") */
  conditions: string;
  /** Temperature in selected unit (rounded) */
  temp: number;
  /** Visual Crossing icon code for mapping to animated icons */
  icon: string;
  /** Average wind speed in mph or km/h (rounded) */
  windSpeed: number;
  /** Maximum precipitation probability in the window (0-100) */
  precipProb: number;
  /** Human-readable precipitation text */
  precipText: string;
}

export interface WeatherChartData {
  /** Time labels for x-axis (e.g., ["08:00", "09:00", ...]) */
  times: string[];
  /** Chart data series */
  series: {
    /** Temperature values aligned with times */
    temp: number[];
    /** Wind speed values aligned with times */
    windspeed: number[];
    /** Precipitation probability values aligned with times */
    precipprob: number[];
  };
}

export interface WeatherCard {
  /** Card type identifier */
  kind: "THIS" | "NEXT";
  /** ISO date string for the card (YYYY-MM-DD) */
  dateISO: string;
  /** Display title (e.g., "This Friday the 15th") */
  title: string;
  /** Summary metrics for the day-part window */
  summary?: WeatherSummary;
  /** Chart data for the day-part window */
  chart?: WeatherChartData;
  /** Part of day for this card */
  dayPart: DayPart;
  /** Error flag - true if no data available */
  hasError?: boolean;
  /** Error message to display */
  errorMessage?: string;
}

export interface WeatherAPIRequest {
  location: {
    label: string;
    lat: number;
    lon: number;
    timezone: string;
  };
  weekday: Weekday;
  partOfDay: DayPart;
  weekOffset: number;
  unitGroup: "us" | "metric";
}

export interface WeatherAPIResponse {
  meta: {
    resolvedAddress: string;
    timezone: string;
    unitGroup: string;
    weekOffset: number;
    weekday: Weekday;
    partOfDay: DayPart;
  };
  cards: [WeatherCard, WeatherCard];
}

export interface WeatherAPIError {
  error: {
    code: string;
    message: string;
  };
}
