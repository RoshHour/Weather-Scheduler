/**
 * Visual Crossing Weather API Client
 *
 * Fetches weather data from the Visual Crossing Timeline API.
 * No caching, no retries - single attempt only as per requirements.
 */

import {
  VISUAL_CROSSING_BASE_URL,
  VISUAL_CROSSING_ELEMENTS,
} from "@/lib/constants";
import { VisualCrossingResponse } from "@/types/weather";

export interface VisualCrossingClientParams {
  /** Location name (e.g., "New York, NY, USA") */
  locationName: string;
  /** Start date (YYYY-MM-DD) */
  date1: string;
  /** End date (YYYY-MM-DD) */
  date2: string;
  /** Unit group: "us" (Fahrenheit, mph) or "metric" (Celsius, km/h) */
  unitGroup?: "us" | "metric";
}

export class VisualCrossingError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public originalError?: unknown
  ) {
    super(message);
    this.name = "VisualCrossingError";
  }
}

/**
 * Fetch weather data from Visual Crossing Timeline API
 *
 * @param params - API request parameters
 * @returns Visual Crossing API response
 * @throws VisualCrossingError if the API call fails
 */
export async function fetchWeatherData(
  params: VisualCrossingClientParams
): Promise<VisualCrossingResponse> {
  const apiKey = process.env.VISUAL_CROSSING_API_KEY;

  if (!apiKey) {
    throw new VisualCrossingError(
      "Visual Crossing API key not configured",
      500
    );
  }

  // Build location path: URL-encode the location name
  const location = encodeURIComponent(params.locationName);

  // Build URL
  const url = new URL(
    `${VISUAL_CROSSING_BASE_URL}/${location}/${params.date1}/${params.date2}`
  );

  // Add query parameters
  url.searchParams.set("key", apiKey);
  url.searchParams.set("contentType", "json");
  url.searchParams.set("unitGroup", params.unitGroup || "us");
  url.searchParams.set("include", "days,hours");
  url.searchParams.set("elements", VISUAL_CROSSING_ELEMENTS);
  url.searchParams.set("iconSet", "icons2");

  try {
    // Fetch with no-store to prevent caching (as per requirements)
    const response = await fetch(url.toString(), {
      cache: "no-store",
      headers: {
        "Accept": "application/json",
      },
    });

    // Handle non-200 responses
    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new VisualCrossingError(
        `Visual Crossing API returned status ${response.status}: ${errorText}`,
        response.status
      );
    }

    // Parse JSON response
    const data: VisualCrossingResponse = await response.json();

    // Validate response has required fields
    if (!data.days || !Array.isArray(data.days)) {
      throw new VisualCrossingError(
        "Invalid response from Visual Crossing API: missing days array",
        502
      );
    }

    return data;
  } catch (error) {
    // If it's already a VisualCrossingError, re-throw
    if (error instanceof VisualCrossingError) {
      throw error;
    }

    // Handle network errors, timeouts, etc.
    if (error instanceof TypeError) {
      throw new VisualCrossingError(
        "Network error while calling Visual Crossing API",
        503,
        error
      );
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      throw new VisualCrossingError(
        "Failed to parse Visual Crossing API response",
        502,
        error
      );
    }

    // Unknown error
    throw new VisualCrossingError(
      "Unexpected error calling Visual Crossing API",
      500,
      error
    );
  }
}
