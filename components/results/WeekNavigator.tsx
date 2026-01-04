/**
 * WeekNavigator Component
 *
 * Previous/next buttons for navigating between weeks
 */

"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface WeekNavigatorProps {
  onPrevious: () => void;
  onNext: () => void;
  canGoPrevious: boolean;
  canGoNext: boolean;
  currentOffset: number;
}

export function WeekNavigator({
  onPrevious,
  onNext,
  canGoPrevious,
  canGoNext,
  currentOffset,
}: WeekNavigatorProps) {
  const getOffsetLabel = () => {
    if (currentOffset === 0) return "Current Week";
    if (currentOffset > 0) return `+${currentOffset} Week${currentOffset > 1 ? "s" : ""}`;
    return `${currentOffset} Week${currentOffset < -1 ? "s" : ""}`;
  };

  return (
    <div className="flex items-center justify-center gap-4 mb-6">
      <Button
        variant="outline"
        size="sm"
        onClick={onPrevious}
        disabled={!canGoPrevious}
      >
        <ChevronLeft className="h-4 w-4 mr-1" />
        Previous Week
      </Button>

      <span className="text-sm font-medium min-w-[120px] text-center">
        {getOffsetLabel()}
      </span>

      <Button
        variant="outline"
        size="sm"
        onClick={onNext}
        disabled={!canGoNext}
      >
        Next Week
        <ChevronRight className="h-4 w-4 ml-1" />
      </Button>
    </div>
  );
}
