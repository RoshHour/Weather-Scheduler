/**
 * useWeather Hook
 *
 * Fetches weather data from the API, manages loading/error states, and provides refetch functionality
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { WeatherAPIResponse, WeatherAPIError, WeatherAPIRequest } from "@/types/weather";
import { Location } from "@/types/location";
import { Weekday, DayPart } from "@/types/schedule";

export interface UseWeatherParams {
  location: Location | null;
  weekday: Weekday;
  partOfDay: DayPart;
  weekOffset: number;
  /** If true, automatically fetch when params change */
  autoFetch?: boolean;
}

export interface UseWeatherResult {
  /** Weather data */
  data: WeatherAPIResponse | null;
  /** Loading state */
  loading: boolean;
  /** Error message */
  error: string | null;
  /** Manually trigger a fetch */
  fetch: () => Promise<void>;
  /** Refetch with current params (for retry button) */
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch weather data from the API
 */
export function useWeather(params: UseWeatherParams): UseWeatherResult {
  const [data, setData] = useState<WeatherAPIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { location, weekday, partOfDay, weekOffset, autoFetch = false } = params;

  const fetchWeather = useCallback(async () => {
    // Don't fetch if location is not available
    if (!location) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const requestBody: WeatherAPIRequest = {
        location: {
          label: location.label,
          lat: location.lat,
          lon: location.lon,
          timezone: location.timezone,
        },
        weekday,
        partOfDay,
        weekOffset,
        unitGroup: "us",
      };

      const response = await fetch("/api/weather", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        // Try to parse error response
        try {
          const errorData: WeatherAPIError = await response.json();
          throw new Error(errorData.error.message || "Failed to fetch weather data");
        } catch {
          throw new Error(`HTTP ${response.status}: Failed to fetch weather data`);
        }
      }

      const weatherData: WeatherAPIResponse = await response.json();
      setData(weatherData);
      setError(null);
    } catch (err) {
      console.error("Weather fetch error:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch weather data";
      setError(errorMessage);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [location, weekday, partOfDay, weekOffset]);

  const refetch = useCallback(async () => {
    await fetchWeather();
  }, [fetchWeather]);

  // Auto-fetch when params change (if enabled)
  useEffect(() => {
    if (autoFetch && location) {
      fetchWeather();
    }
  }, [autoFetch, fetchWeather, location]);

  return {
    data,
    loading,
    error,
    fetch: fetchWeather,
    refetch,
  };
}
