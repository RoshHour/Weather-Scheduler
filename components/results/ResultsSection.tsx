/**
 * ResultsSection Component
 *
 * Handles displaying weather results with loading, error, and empty states
 */

"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { WeatherAPIResponse } from "@/types/weather";
import { WeatherCardsGrid } from "./WeatherCardsGrid";
import { WeekNavigator } from "./WeekNavigator";
import { AlertCircle, CloudOff } from "lucide-react";

export interface ResultsSectionProps {
  data: WeatherAPIResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  canGoPrevious: boolean;
  canGoNext: boolean;
  currentOffset: number;
}

export function ResultsSection({
  data,
  loading,
  error,
  onRetry,
  onPreviousWeek,
  onNextWeek,
  canGoPrevious,
  canGoNext,
  currentOffset,
}: ResultsSectionProps) {
  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-[500px] rounded-lg" />
          <Skeleton className="h-[500px] rounded-lg" />
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry} className="w-fit">
            Try Again
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // Empty state (no data yet)
  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CloudOff className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Ready to Plan Your Week?</h3>
        <p className="text-sm text-muted-foreground">
          Select a location, weekday, and time of day to see your weather forecast.
        </p>
      </div>
    );
  }

  // Success state with data
  return (
    <div className="space-y-6">
      <WeekNavigator
        onPrevious={onPreviousWeek}
        onNext={onNextWeek}
        canGoPrevious={canGoPrevious}
        canGoNext={canGoNext}
        currentOffset={currentOffset}
      />
      <WeatherCardsGrid cards={data.cards} />
    </div>
  );
}
