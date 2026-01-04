/**
 * Weather Scheduler Main Page
 *
 * Orchestrates the entire weather scheduler app
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { Location } from "@/types/location";
import { Weekday, DayPart } from "@/types/schedule";
import { FiltersBar } from "@/components/filters/FiltersBar";
import { ResultsSection } from "@/components/results/ResultsSection";
import { useDefaultLocation } from "@/hooks/useDefaultLocation";
import { useWeekOffset } from "@/hooks/useWeekOffset";
import { useWeather } from "@/hooks/useWeather";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster, toast } from "sonner";

export default function HomePage() {
  // Location state
  const {
    location: defaultLocation,
    loading: locationLoading,
  } = useDefaultLocation();

  // Use default location directly if no location is set
  const [location, setLocation] = useState<Location | null>(null);

  // Initialize location from defaultLocation (avoid setState in effect)
  const effectiveLocation = location || defaultLocation;

  // Filter states
  const [weekday, setWeekday] = useState<Weekday>("FRIDAY");
  const [dayPart, setDayPart] = useState<DayPart>("AFTERNOON");

  // Week offset state
  const weekOffset = useWeekOffset(0);

  // Track if we're navigating weeks
  const isNavigating = useRef(false);

  // Weather data fetching
  const weather = useWeather({
    location: effectiveLocation,
    weekday,
    partOfDay: dayPart,
    weekOffset: weekOffset.offset,
    autoFetch: false, // Manual fetch on submit
  });

  // Refetch when offset changes during navigation
  useEffect(() => {
    if (isNavigating.current && effectiveLocation) {
      weather.refetch();
    }
  }, [weekOffset.offset, effectiveLocation, weather]);

  // Check for empty data after navigation
  useEffect(() => {
    if (isNavigating.current && weather.data && !weather.loading) {
      const hasEmptyData =
        weather.data.cards[0]?.hasError ||
        weather.data.cards[1]?.hasError ||
        weather.data.cards[0]?.chart?.times.length === 0 ||
        weather.data.cards[1]?.chart?.times.length === 0;

      if (hasEmptyData) {
        toast.error("No weather data available for this week");
      }
      isNavigating.current = false;
    }
  }, [weather.data, weather.loading]);

  // Check for rate limit error
  useEffect(() => {
    if (weather.error && weather.error.includes("Maximum daily usage limit reached")) {
      toast.error("Maximum daily usage limit reached, please try again later");
    }
  }, [weather.error]);

  // Handle submit
  const handleSubmit = () => {
    if (effectiveLocation) {
      weather.fetch();
    }
  };

  // Handle week navigation
  const handlePreviousWeek = () => {
    isNavigating.current = true;
    weekOffset.previous();
    // useEffect will trigger refetch when offset changes
  };

  const handleNextWeek = () => {
    isNavigating.current = true;
    weekOffset.next();
    // useEffect will trigger refetch when offset changes
  };

  // Filter out rate limit errors from being shown in ResultsSection
  const displayError = weather.error && !weather.error.includes("Maximum daily usage limit reached")
    ? weather.error
    : null;

  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" richColors />
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Weather Scheduler</h1>
          <p className="text-muted-foreground mt-1">
            Plan your week with precise weather forecasts
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Filters */}
          {locationLoading ? (
            <Skeleton className="h-[200px] rounded-lg" />
          ) : (
            <FiltersBar
              location={effectiveLocation}
              onLocationChange={setLocation}
              weekday={weekday}
              onWeekdayChange={setWeekday}
              dayPart={dayPart}
              onDayPartChange={setDayPart}
              onSubmit={handleSubmit}
              loading={weather.loading}
              disabled={locationLoading}
            />
          )}

          {/* Results */}
          <ResultsSection
            data={weather.data}
            loading={weather.loading}
            error={displayError}
            onRetry={weather.refetch}
            onPreviousWeek={handlePreviousWeek}
            onNextWeek={handleNextWeek}
            canGoPrevious={weekOffset.canGoPrevious}
            canGoNext={weekOffset.canGoNext}
            currentOffset={weekOffset.offset}
          />
        </div>
      </main>
    </div>
  );
}
