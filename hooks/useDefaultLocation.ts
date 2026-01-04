/**
 * useDefaultLocation Hook
 *
 * Returns the default location (New York, NY)
 */

"use client";

import { useState } from "react";
import { Location } from "@/types/location";
import { DEFAULT_LOCATION } from "@/lib/constants";

export interface UseDefaultLocationResult {
  location: Location | null;
  loading: boolean;
  error: string | null;
  source: "browser" | "ip" | "default" | null;
}

/**
 * Hook to get default location (hardcoded to NYC)
 */
export function useDefaultLocation(): UseDefaultLocationResult {
  const [location] = useState<Location>(DEFAULT_LOCATION);
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);
  const [source] = useState<"browser" | "ip" | "default" | null>("default");

  return {
    location,
    loading,
    error,
    source,
  };
}
