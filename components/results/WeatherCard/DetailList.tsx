/**
 * DetailList Component
 *
 * Displays weather details (wind speed, precipitation)
 */

"use client";

import { AnimatedWindIcon } from "@/components/icons/AnimatedWindIcon";
import { AnimatedRainIcon } from "@/components/icons/AnimatedRainIcon";
import { WeatherSummary } from "@/types/weather";

export interface DetailListProps {
  summary: WeatherSummary;
}

export function DetailList({ summary }: DetailListProps) {
  return (
    <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-400">
      {/* Wind */}
      <div className="flex items-center gap-2">
        <AnimatedWindIcon size={16} className="text-teal-500" />
        <span>Winds {summary.windSpeed} mph</span>
      </div>

      {/* Precipitation */}
      <div className="flex items-center gap-2">
        <AnimatedRainIcon size={16} className="text-blue-500" />
        <span className="capitalize">{summary.precipText}</span>
      </div>
    </div>
  );
}
