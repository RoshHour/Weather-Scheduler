/**
 * WeatherCard Component
 *
 * Complete weather card displaying summary, details, and chart
 */

"use client";

import { Card } from "@/components/ui/card";
import { WeatherCard as WeatherCardType } from "@/types/weather";
import { WeatherCardHeader } from "./WeatherCardHeader";
import { SummaryRow } from "./SummaryRow";
import { DetailList } from "./DetailList";
import { WeatherChart } from "./WeatherChart";
import { ErrorWeatherCard } from "./ErrorWeatherCard";

export interface WeatherCardProps {
  data: WeatherCardType;
}

export function WeatherCard({ data }: WeatherCardProps) {
  // If card has error, render error state
  if (data.hasError) {
    return (
      <ErrorWeatherCard
        title={data.title}
        errorMessage={data.errorMessage || "No data available"}
        kind={data.kind}
      />
    );
  }

  // Map day part to display text
  const dayPartLabels = {
    MORNING: "Morning",
    AFTERNOON: "Afternoon",
    EVENING: "Evening",
  };

  return (
    <Card className="p-6">
      <WeatherCardHeader title={data.title} kind={data.kind} />
      <SummaryRow summary={data.summary!} />
      <DetailList summary={data.summary!} />
      <div className="mt-6">
        <WeatherChart chartData={data.chart!} />
      </div>
      {/* Time of day display */}
      <div className="mt-4 text-sm text-center">
        <span>{dayPartLabels[data.dayPart]}</span>
      </div>
    </Card>
  );
}
