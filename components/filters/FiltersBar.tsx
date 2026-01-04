/**
 * FiltersBar Component
 *
 * Composes all filter components (location, weekday, day part, submit button)
 */

"use client";

import { Location } from "@/types/location";
import { Weekday, DayPart } from "@/types/schedule";
import { LocationSearchInput } from "./LocationSearchInput";
import { WeekdaySelect } from "./WeekdaySelect";
import { DayPartSelect } from "./DayPartSelect";
import { SubmitButton } from "./SubmitButton";
import { Card } from "@/components/ui/card";

export interface FiltersBarProps {
  location: Location | null;
  onLocationChange: (location: Location) => void;
  weekday: Weekday;
  onWeekdayChange: (weekday: Weekday) => void;
  dayPart: DayPart;
  onDayPartChange: (dayPart: DayPart) => void;
  onSubmit: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export function FiltersBar({
  location,
  onLocationChange,
  weekday,
  onWeekdayChange,
  dayPart,
  onDayPartChange,
  onSubmit,
  loading = false,
  disabled = false,
}: FiltersBarProps) {
  // Check if submit button should be disabled
  const isSubmitDisabled = disabled || !location || loading;

  return (
    <Card className="p-6">
      <div className="flex flex-col md:flex-row gap-4 md:items-end">
        {/* Location */}
        <div className="md:w-[512px] flex-shrink-0">
          <LocationSearchInput
            value={location}
            onChange={onLocationChange}
            disabled={disabled}
          />
        </div>

        {/* Weekday */}
        <WeekdaySelect
          value={weekday}
          onChange={onWeekdayChange}
          disabled={disabled}
        />

        {/* Day Part */}
        <DayPartSelect
          value={dayPart}
          onChange={onDayPartChange}
          disabled={disabled}
        />

        {/* Submit button */}
        <div className="md:ml-auto">
          <SubmitButton
            onClick={onSubmit}
            disabled={isSubmitDisabled}
            loading={loading}
          />
        </div>
      </div>
    </Card>
  );
}
