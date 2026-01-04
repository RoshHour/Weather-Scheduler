/**
 * MetricToggles Component
 *
 * Emoji toggles for chart metrics (temp, wind, precipitation)
 */

"use client";

import { Button } from "@/components/ui/button";

export interface MetricTogglesProps {
  enabledMetrics: {
    temp: boolean;
    windspeed: boolean;
    precipprob: boolean;
  };
  onToggle: (metric: "temp" | "windspeed" | "precipprob") => void;
}

const metricConfig = [
  {
    key: "temp" as const,
    emoji: "🌡️",
    label: "Temperature",
  },
  {
    key: "windspeed" as const,
    emoji: "💨",
    label: "Wind",
  },
  {
    key: "precipprob" as const,
    emoji: "☔",
    label: "Rain",
  },
];

export function MetricToggles({ enabledMetrics, onToggle }: MetricTogglesProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {metricConfig.map((metric) => (
        <Button
          key={metric.key}
          variant={enabledMetrics[metric.key] ? "default" : "outline"}
          size="sm"
          onClick={() => onToggle(metric.key)}
          className="text-base"
        >
          <span className="mr-1 text-xl" style={{ fontFamily: 'system-ui, -apple-system, "Segoe UI Emoji", "Noto Color Emoji"' }}>
            {metric.emoji}
          </span>
          {metric.label}
        </Button>
      ))}
    </div>
  );
}
