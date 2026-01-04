/**
 * WeekdaySelect Component
 *
 * Dropdown for selecting a weekday (Monday-Sunday)
 */

"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Weekday } from "@/types/schedule";
import { WEEKDAYS } from "@/lib/constants";

export interface WeekdaySelectProps {
  value: Weekday;
  onChange: (weekday: Weekday) => void;
  disabled?: boolean;
}

const weekdayOptions: { value: Weekday; label: string }[] = [
  { value: "MONDAY", label: WEEKDAYS.MONDAY.label },
  { value: "TUESDAY", label: WEEKDAYS.TUESDAY.label },
  { value: "WEDNESDAY", label: WEEKDAYS.WEDNESDAY.label },
  { value: "THURSDAY", label: WEEKDAYS.THURSDAY.label },
  { value: "FRIDAY", label: WEEKDAYS.FRIDAY.label },
  { value: "SATURDAY", label: WEEKDAYS.SATURDAY.label },
  { value: "SUNDAY", label: WEEKDAYS.SUNDAY.label },
];

export function WeekdaySelect({ value, onChange, disabled }: WeekdaySelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="weekday-select" className="text-sm font-medium">
        Weekday
      </label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger id="weekday-select" className="w-full md:w-[180px]">
          <SelectValue placeholder="Select weekday" />
        </SelectTrigger>
        <SelectContent>
          {weekdayOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
