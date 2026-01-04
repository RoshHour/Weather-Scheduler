/**
 * IP Geolocation Service
 *
 * Uses ipapi.co to get location from IP address (no API key required for basic usage)
 */

import { IPGeolocationResponse, Location } from "@/types/location";
import { IP_GEO_API_URL } from "@/lib/constants";

export class IPGeolocationError extends Error {
  constructor(message: string, public originalError?: unknown) {
    super(message);
    this.name = "IPGeolocationError";
  }
}

/**
 * Fetch location data from IP address using ipapi.co
 *
 * @returns Location object with coordinates and timezone
 * @throws IPGeolocationError if the API call fails
 */
export async function getLocationFromIP(): Promise<Location> {
  try {
    const response = await fetch(IP_GEO_API_URL, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new IPGeolocationError(
        `IP geolocation API returned status ${response.status}`
      );
    }

    const data: IPGeolocationResponse = await response.json();

    // Validate response has required fields
    if (
      !data.latitude ||
      !data.longitude ||
      !data.timezone ||
      !data.city ||
      !data.country_name
    ) {
      throw new IPGeolocationError(
        "Invalid response from IP geolocation API: missing required fields"
      );
    }

    // Build location label
    const label = data.region
      ? `${data.city}, ${data.region}, ${data.country_name}`
      : `${data.city}, ${data.country_name}`;

    return {
      label,
      lat: data.latitude,
      lon: data.longitude,
      timezone: data.timezone,
    };
  } catch (error) {
    // If it's already an IPGeolocationError, re-throw
    if (error instanceof IPGeolocationError) {
      throw error;
    }

    // Handle network errors
    if (error instanceof TypeError) {
      throw new IPGeolocationError(
        "Network error while calling IP geolocation API",
        error
      );
    }

    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      throw new IPGeolocationError(
        "Failed to parse IP geolocation API response",
        error
      );
    }

    // Unknown error
    throw new IPGeolocationError(
      "Unexpected error calling IP geolocation API",
      error
    );
  }
}
