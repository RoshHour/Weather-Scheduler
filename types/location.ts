/**
 * Location type definitions for the weather scheduler app
 */

export interface Location {
  /** Display label for the location (e.g., "Dolores Park, San Francisco, CA") */
  label: string;
  /** Latitude coordinate */
  lat: number;
  /** Longitude coordinate */
  lon: number;
  /** IANA timezone identifier (e.g., "America/Los_Angeles") */
  timezone: string;
}

export interface LocationAutocompleteResult {
  /** Unique identifier for the place */
  placeId: string;
  /** Formatted address for display */
  description: string;
  /** Main text (usually the place name) */
  mainText: string;
  /** Secondary text (usually the address) */
  secondaryText: string;
}

export interface IPGeolocationResponse {
  /** IP address */
  ip: string;
  /** City name */
  city: string;
  /** Region/state name */
  region: string;
  /** Country code (e.g., "US") */
  country_code: string;
  /** Country name */
  country_name: string;
  /** Latitude */
  latitude: number;
  /** Longitude */
  longitude: number;
  /** IANA timezone */
  timezone: string;
}

export interface BrowserGeolocationCoords {
  latitude: number;
  longitude: number;
  accuracy: number;
}
