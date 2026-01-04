/**
 * useWeekOffset Hook
 *
 * Manages week offset state (unlimited) for navigating between weeks
 */

"use client";

import { useState, useCallback } from "react";

export interface UseWeekOffsetResult {
  /** Current week offset (unlimited) */
  offset: number;
  /** Go to previous week */
  previous: () => void;
  /** Go to next week */
  next: () => void;
  /** Set offset directly */
  setOffset: (offset: number) => void;
  /** Reset to current week (offset 0) */
  reset: () => void;
  /** Whether previous button should be disabled (always true for unlimited) */
  canGoPrevious: boolean;
  /** Whether next button should be disabled (always true for unlimited) */
  canGoNext: boolean;
}

/**
 * Hook to manage week offset navigation
 */
export function useWeekOffset(initialOffset: number = 0): UseWeekOffsetResult {
  const [offset, setOffsetState] = useState(initialOffset);

  const setOffset = useCallback((newOffset: number) => {
    setOffsetState(newOffset);
  }, []);

  const previous = useCallback(() => {
    setOffsetState(prev => prev - 1);
  }, []);

  const next = useCallback(() => {
    setOffsetState(prev => prev + 1);
  }, []);

  const reset = useCallback(() => {
    setOffsetState(0);
  }, []);

  // Always allow navigation (unlimited offset)
  const canGoPrevious = true;
  const canGoNext = true;

  return {
    offset,
    previous,
    next,
    setOffset,
    reset,
    canGoPrevious,
    canGoNext,
  };
}
