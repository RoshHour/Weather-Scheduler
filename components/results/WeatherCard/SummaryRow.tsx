/**
 * SummaryRow Component
 *
 * Main weather summary row with icon and temperature
 */

"use client";

import { WeatherIcon } from "@/components/icons/WeatherIcon";
import { WeatherSummary } from "@/types/weather";

export interface SummaryRowProps {
  summary: WeatherSummary;
}

export function SummaryRow({ summary }: SummaryRowProps) {
  return (
    <div className="flex items-center gap-4 mb-4">
      <WeatherIcon icon={summary.icon} size={64} />
      <div className="flex flex-col">
        <span className="text-3xl font-bold">{summary.temp}°F</span>
        <span className="text-lg text-muted-foreground">
          {summary.conditions}
        </span>
      </div>
    </div>
  );
}
