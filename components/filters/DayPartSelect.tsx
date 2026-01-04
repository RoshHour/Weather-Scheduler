/**
 * DayPartSelect Component
 *
 * Dropdown for selecting part of day (Morning/Afternoon/Evening)
 */

"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DayPart } from "@/types/schedule";
import { DAY_PART_CONFIG } from "@/lib/constants";

export interface DayPartSelectProps {
  value: DayPart;
  onChange: (dayPart: DayPart) => void;
  disabled?: boolean;
}

const dayPartOptions: { value: DayPart; label: string; description: string }[] = [
  {
    value: "MORNING",
    label: DAY_PART_CONFIG.MORNING.label,
    description: "8 AM - 12 PM",
  },
  {
    value: "AFTERNOON",
    label: DAY_PART_CONFIG.AFTERNOON.label,
    description: "12 PM - 5 PM",
  },
  {
    value: "EVENING",
    label: DAY_PART_CONFIG.EVENING.label,
    description: "5 PM - 9 PM",
  },
];

export function DayPartSelect({ value, onChange, disabled }: DayPartSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="daypart-select" className="text-sm font-medium">
        Time of Day
      </label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id="daypart-select" className="w-full md:w-[200px]">
          <SelectValue placeholder="Select time" />
        </SelectTrigger>
        <SelectContent>
          {dayPartOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-end gap-2">
                <span>{option.label}</span>
                <span className="text-xs text-muted-foreground">
                  {option.description}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
