/**
 * WeatherCardsGrid Component
 *
 * Responsive grid for displaying weather cards (2 columns on desktop, 1 on mobile)
 */

"use client";

import { WeatherCard as WeatherCardType } from "@/types/weather";
import { WeatherCard } from "./WeatherCard/WeatherCard";

export interface WeatherCardsGridProps {
  cards: [WeatherCardType, WeatherCardType];
}

export function WeatherCardsGrid({ cards }: WeatherCardsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <WeatherCard data={cards[0]} />
      <WeatherCard data={cards[1]} />
    </div>
  );
}
