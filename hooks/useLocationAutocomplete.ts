/**
 * useLocationAutocomplete Hook
 *
 * Provides debounced location autocomplete using Google Places API
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { LocationAutocompleteResult, Location } from "@/types/location";
import {
  getAutocompleteSuggestions,
  getLocationFromPlaceId,
} from "@/lib/geolocation/googlePlaces";
import { AUTOCOMPLETE_DEBOUNCE_MS, AUTOCOMPLETE_MIN_CHARS } from "@/lib/constants";

export interface UseLocationAutocompleteResult {
  /** Autocomplete suggestions */
  suggestions: LocationAutocompleteResult[];
  /** Loading state for suggestions */
  loading: boolean;
  /** Error message if autocomplete fails */
  error: string | null;
  /** Search for suggestions (debounced) */
  search: (query: string) => void;
  /** Select a suggestion and get full location details */
  selectSuggestion: (placeId: string) => Promise<Location>;
  /** Clear suggestions */
  clearSuggestions: () => void;
}

/**
 * Hook for location autocomplete with debouncing
 */
export function useLocationAutocomplete(): UseLocationAutocompleteResult {
  const [suggestions, setSuggestions] = useState<LocationAutocompleteResult[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(
    null
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  const search = useCallback(
    (query: string) => {
      // Clear previous timer
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }

      // Clear suggestions if query is too short
      if (!query || query.trim().length < AUTOCOMPLETE_MIN_CHARS) {
        setSuggestions([]);
        setError(null);
        setLoading(false);
        return;
      }

      // Set loading state
      setLoading(true);
      setError(null);

      // Debounce the API call
      const timer = setTimeout(async () => {
        try {
          const results = await getAutocompleteSuggestions(query);
          setSuggestions(results);
          setError(null);
        } catch (err) {
          console.error("Autocomplete error:", err);
          setError("Failed to fetch location suggestions");
          setSuggestions([]);
        } finally {
          setLoading(false);
        }
      }, AUTOCOMPLETE_DEBOUNCE_MS);

      setDebounceTimer(timer);
    },
    [debounceTimer]
  );

  const selectSuggestion = useCallback(async (placeId: string): Promise<Location> => {
    try {
      setLoading(true);
      setError(null);
      const location = await getLocationFromPlaceId(placeId);
      setSuggestions([]); // Clear suggestions after selection
      return location;
    } catch (err) {
      console.error("Location selection error:", err);
      setError("Failed to get location details");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setError(null);
    setLoading(false);
  }, []);

  return {
    suggestions,
    loading,
    error,
    search,
    selectSuggestion,
    clearSuggestions,
  };
}
