/**
 * ErrorWeatherCard Component
 *
 * Displays an error state when weather data is not available
 */

"use client";

import { Card } from "@/components/ui/card";
import { CloudOff } from "lucide-react";

export interface ErrorWeatherCardProps {
  title: string;
  errorMessage: string;
  kind: "THIS" | "NEXT";
}

export function ErrorWeatherCard({ title, errorMessage, kind }: ErrorWeatherCardProps) {
  const titleColor = kind === "THIS" ? "text-red-600" : "";

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="border-b pb-3 mb-4">
        <h3 className={`text-xl font-semibold text-center ${titleColor}`}>{title}</h3>
      </div>

      {/* Error content */}
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CloudOff className="h-16 w-16 text-muted-foreground mb-4" />
        <p className="text-sm text-muted-foreground">{errorMessage}</p>
      </div>
    </Card>
  );
}
