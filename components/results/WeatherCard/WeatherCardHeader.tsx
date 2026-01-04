/**
 * WeatherCardHeader Component
 *
 * Header for weather card displaying title (e.g., "This Friday the 15th")
 */

"use client";

export interface WeatherCardHeaderProps {
  title: string;
  kind: "THIS" | "NEXT";
}

export function WeatherCardHeader({ title, kind }: WeatherCardHeaderProps) {
  const titleColor = kind === "THIS" ? "text-red-600" : "";

  return (
    <div className="border-b pb-3 mb-4">
      <h3 className={`text-xl font-semibold text-center ${titleColor}`}>{title}</h3>
    </div>
  );
}
