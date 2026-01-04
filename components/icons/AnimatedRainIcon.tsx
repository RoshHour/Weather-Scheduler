/**
 * AnimatedRainIcon Component
 *
 * Simple animated rain icon
 */

"use client";

import { CloudRain } from "lucide-react";

export interface AnimatedRainIconProps {
  size?: number;
  className?: string;
}

export function AnimatedRainIcon({ size = 16, className = "" }: AnimatedRainIconProps) {
  return (
    <CloudRain
      size={size}
      className={className}
      strokeWidth={2}
    />
  );
}
