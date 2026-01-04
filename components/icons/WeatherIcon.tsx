/**
 * WeatherIcon Component
 *
 * Maps Visual Crossing icon codes to colored weather icons
 */

"use client";

import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudDrizzle,
  CloudFog,
  Wind,
  CloudLightning,
  Moon,
  CloudMoon,
} from "lucide-react";

export interface WeatherIconProps {
  icon: string;
  size?: number;
  className?: string;
}

export function WeatherIcon({ icon, size = 48, className = "" }: WeatherIconProps) {
  const code = icon.toLowerCase();

  // Render icon directly based on code to avoid creating components during render
  let iconElement;

  if (code.includes("clear-day") || code.includes("clear")) {
    iconElement = <Sun size={size} className="text-yellow-500" strokeWidth={1.5} />;
  } else if (code.includes("clear-night")) {
    iconElement = <Moon size={size} className="text-slate-400" strokeWidth={1.5} />;
  } else if (code.includes("partly-cloudy-day") || code.includes("cloudy")) {
    iconElement = <Cloud size={size} className="text-gray-400" strokeWidth={1.5} />;
  } else if (code.includes("partly-cloudy-night")) {
    iconElement = <CloudMoon size={size} className="text-slate-400" strokeWidth={1.5} />;
  } else if (code.includes("rain")) {
    iconElement = <CloudRain size={size} className="text-blue-500" strokeWidth={1.5} />;
  } else if (code.includes("drizzle")) {
    iconElement = <CloudDrizzle size={size} className="text-blue-400" strokeWidth={1.5} />;
  } else if (code.includes("snow") || code.includes("sleet")) {
    iconElement = <CloudSnow size={size} className="text-cyan-300" strokeWidth={1.5} />;
  } else if (code.includes("fog") || code.includes("haze")) {
    iconElement = <CloudFog size={size} className="text-gray-500" strokeWidth={1.5} />;
  } else if (code.includes("wind")) {
    iconElement = <Wind size={size} className="text-teal-500" strokeWidth={1.5} />;
  } else if (code.includes("thunder") || code.includes("lightning")) {
    iconElement = <CloudLightning size={size} className="text-purple-500" strokeWidth={1.5} />;
  } else {
    iconElement = <Cloud size={size} className="text-gray-400" strokeWidth={1.5} />;
  }

  return <div className={`inline-flex ${className}`}>{iconElement}</div>;
}
