/**
 * Google Places API Integration
 *
 * Provides location autocomplete and timezone resolution using Google Maps APIs
 */

import { Location, LocationAutocompleteResult } from "@/types/location";

export class GooglePlacesError extends Error {
  constructor(message: string, public originalError?: unknown) {
    super(message);
    this.name = "GooglePlacesError";
  }
}

let isGoogleLoaded = false;
let placesService: google.maps.places.AutocompleteService | null = null;
let geocoder: google.maps.Geocoder | null = null;

/**
 * Load Google Maps script dynamically
 */
function loadGoogleMapsScript(apiKey: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (isGoogleLoaded && typeof google !== "undefined") {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      isGoogleLoaded = true;
      resolve();
    };

    script.onerror = () => {
      reject(new GooglePlacesError("Failed to load Google Maps script"));
    };

    document.head.appendChild(script);
  });
}

/**
 * Initialize Google Maps API
 */
async function initializeGoogle(): Promise<void> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    throw new GooglePlacesError("Google Maps API key not configured");
  }

  if (!isGoogleLoaded) {
    await loadGoogleMapsScript(apiKey);
  }

  if (!placesService) {
    placesService = new google.maps.places.AutocompleteService();
  }

  if (!geocoder) {
    geocoder = new google.maps.Geocoder();
  }
}

/**
 * Fetch autocomplete suggestions for a location query
 *
 * @param query - User input query
 * @returns Array of autocomplete suggestions
 */
export async function getAutocompleteSuggestions(
  query: string
): Promise<LocationAutocompleteResult[]> {
  if (!query || query.trim().length === 0) {
    return [];
  }

  try {
    await initializeGoogle();

    if (!placesService) {
      throw new GooglePlacesError("Places service not initialized");
    }

    return new Promise((resolve, reject) => {
      placesService!.getPlacePredictions(
        {
          input: query,
          types: ["geocode"],
        },
        (predictions, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
            const results: LocationAutocompleteResult[] = predictions.map(
              (prediction) => ({
                placeId: prediction.place_id,
                description: prediction.description,
                mainText: prediction.structured_formatting.main_text,
                secondaryText: prediction.structured_formatting.secondary_text || "",
              })
            );
            resolve(results);
          } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            resolve([]);
          } else {
            reject(
              new GooglePlacesError(
                `Places autocomplete failed with status: ${status}`
              )
            );
          }
        }
      );
    });
  } catch (error) {
    if (error instanceof GooglePlacesError) {
      throw error;
    }
    throw new GooglePlacesError("Failed to fetch autocomplete suggestions", error);
  }
}

/**
 * Get full location details from a place ID
 *
 * @param placeId - Google Place ID
 * @returns Location object with coordinates and timezone
 */
export async function getLocationFromPlaceId(
  placeId: string
): Promise<Location> {
  try {
    await initializeGoogle();

    if (!geocoder) {
      throw new GooglePlacesError("Geocoder not initialized");
    }

    // Get geocoding results
    const geocodeResult = await new Promise<google.maps.GeocoderResult>(
      (resolve, reject) => {
        geocoder!.geocode({ placeId }, (results, status) => {
          if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
            resolve(results[0]);
          } else {
            reject(
              new GooglePlacesError(`Geocoding failed with status: ${status}`)
            );
          }
        });
      }
    );

    const lat = geocodeResult.geometry.location.lat();
    const lon = geocodeResult.geometry.location.lng();
    const label = geocodeResult.formatted_address;

    // Fetch timezone from Google Time Zone API
    const timezone = await getTimezoneForCoordinates(lat, lon);

    return {
      label,
      lat,
      lon,
      timezone,
    };
  } catch (error) {
    if (error instanceof GooglePlacesError) {
      throw error;
    }
    throw new GooglePlacesError("Failed to get location from place ID", error);
  }
}

/**
 * Get timezone for coordinates using Google Time Zone API
 *
 * @param lat - Latitude
 * @param lon - Longitude
 * @returns IANA timezone identifier
 */
export async function getTimezoneForCoordinates(
  lat: number,
  lon: number
): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    throw new GooglePlacesError("Google Maps API key not configured");
  }

  // Use current timestamp for timezone lookup
  const timestamp = Math.floor(Date.now() / 1000);

  const url = new URL("https://maps.googleapis.com/maps/api/timezone/json");
  url.searchParams.set("location", `${lat},${lon}`);
  url.searchParams.set("timestamp", timestamp.toString());
  url.searchParams.set("key", apiKey);

  try {
    const response = await fetch(url.toString(), {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new GooglePlacesError(
        `Timezone API returned status ${response.status}`
      );
    }

    const data = await response.json();

    if (data.status !== "OK" || !data.timeZoneId) {
      throw new GooglePlacesError(
        `Timezone API failed with status: ${data.status}`
      );
    }

    return data.timeZoneId;
  } catch (error) {
    if (error instanceof GooglePlacesError) {
      throw error;
    }
    throw new GooglePlacesError("Failed to fetch timezone", error);
  }
}
