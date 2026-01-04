/**
 * AnimatedWindIcon Component
 *
 * Simple animated wind icon
 */

"use client";

import { Wind } from "lucide-react";

export interface AnimatedWindIconProps {
  size?: number;
  className?: string;
}

export function AnimatedWindIcon({ size = 16, className = "" }: AnimatedWindIconProps) {
  return (
    <Wind
      size={size}
      className={className}
      strokeWidth={2}
    />
  );
}
