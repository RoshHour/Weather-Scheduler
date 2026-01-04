import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  calculateScheduleDates,
  formatDateForAPI,
  getOrdinalSuffix,
  formatCardTitle,
} from "@/lib/schedule/scheduleCalculator";
import { Weekday } from "@/types/schedule";

describe("scheduleCalculator", () => {
  describe("calculateScheduleDates", () => {
    beforeEach(() => {
      // Mock current date as Monday, January 6, 2025, 10:00 AM EST
      vi.setSystemTime(new Date("2025-01-06T10:00:00-05:00"));
    });

    it("should calculate this/next weekday when today is not the target day", () => {
      // Today is Monday (Jan 6), looking for Friday
      const result = calculateScheduleDates("FRIDAY", 0, "America/New_York");

      // This Friday should be Jan 10, 2025
      expect(result.thisWeekday.getDate()).toBe(10);
      expect(result.thisWeekday.getMonth()).toBe(0); // January

      // Next Friday should be Jan 17, 2025
      expect(result.nextWeekday.getDate()).toBe(17);
      expect(result.nextWeekday.getMonth()).toBe(0);
    });

    it("should treat today as 'This {Weekday}' when today matches the target", () => {
      // Today is Monday (Jan 6), looking for Monday
      const result = calculateScheduleDates("MONDAY", 0, "America/New_York");

      // This Monday should be today (Jan 6, 2025)
      expect(result.thisWeekday.getDate()).toBe(6);
      expect(result.thisWeekday.getMonth()).toBe(0);

      // Next Monday should be Jan 13, 2025
      expect(result.nextWeekday.getDate()).toBe(13);
      expect(result.nextWeekday.getMonth()).toBe(0);
    });

    it("should handle positive week offset", () => {
      // Today is Monday (Jan 6), looking for Friday with +1 week offset
      const result = calculateScheduleDates("FRIDAY", 1, "America/New_York");

      // This Friday should be Jan 17 (next week's Friday)
      expect(result.thisWeekday.getDate()).toBe(17);

      // Next Friday should be Jan 24
      expect(result.nextWeekday.getDate()).toBe(24);
    });

    it("should handle negative week offset", () => {
      // Today is Monday (Jan 6), looking for Friday with -1 week offset
      const result = calculateScheduleDates("FRIDAY", -1, "America/New_York");

      // This Friday should be Jan 3 (last week's Friday)
      expect(result.thisWeekday.getDate()).toBe(3);

      // Next Friday should be Jan 10
      expect(result.nextWeekday.getDate()).toBe(10);
    });

    it("should handle maximum positive offset (+2 weeks)", () => {
      const result = calculateScheduleDates("FRIDAY", 2, "America/New_York");

      // This Friday should be Jan 24
      expect(result.thisWeekday.getDate()).toBe(24);

      // Next Friday should be Jan 31
      expect(result.nextWeekday.getDate()).toBe(31);
    });

    it("should handle maximum negative offset (-2 weeks)", () => {
      const result = calculateScheduleDates("FRIDAY", -2, "America/New_York");

      // This Friday should be Dec 27, 2024
      expect(result.thisWeekday.getDate()).toBe(27);
      expect(result.thisWeekday.getMonth()).toBe(11); // December
      expect(result.thisWeekday.getFullYear()).toBe(2024);

      // Next Friday should be Jan 3, 2025
      expect(result.nextWeekday.getDate()).toBe(3);
      expect(result.nextWeekday.getMonth()).toBe(0); // January
    });

    it("should handle Sunday as target weekday", () => {
      // Today is Monday (Jan 6), looking for Sunday
      const result = calculateScheduleDates("SUNDAY", 0, "America/New_York");

      // This Sunday should be Jan 12
      expect(result.thisWeekday.getDate()).toBe(12);

      // Next Sunday should be Jan 19
      expect(result.nextWeekday.getDate()).toBe(19);
    });

    it("should handle Saturday as target weekday", () => {
      // Today is Monday (Jan 6), looking for Saturday
      const result = calculateScheduleDates("SATURDAY", 0, "America/New_York");

      // This Saturday should be Jan 11
      expect(result.thisWeekday.getDate()).toBe(11);

      // Next Saturday should be Jan 18
      expect(result.nextWeekday.getDate()).toBe(18);
    });

    it("should work with different timezones", () => {
      // Test with Pacific timezone
      const result = calculateScheduleDates(
        "FRIDAY",
        0,
        "America/Los_Angeles"
      );

      // Should still be looking for Friday Jan 10 from Monday Jan 6
      expect(result.thisWeekday.getDate()).toBe(10);
      expect(result.nextWeekday.getDate()).toBe(17);
    });

    it("should calculate all weekdays correctly", () => {
      const weekdays: Weekday[] = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY",
      ];

      weekdays.forEach((weekday) => {
        const result = calculateScheduleDates(weekday, 0, "America/New_York");

        // Ensure nextWeekday is exactly 7 days after thisWeekday
        const diff =
          result.nextWeekday.getTime() - result.thisWeekday.getTime();
        const daysDiff = diff / (1000 * 60 * 60 * 24);

        expect(daysDiff).toBe(7);
      });
    });
  });

  describe("formatDateForAPI", () => {
    it("should format date as YYYY-MM-DD", () => {
      const date = new Date("2025-01-15T10:30:00");
      const formatted = formatDateForAPI(date);

      expect(formatted).toBe("2025-01-15");
    });

    it("should pad single-digit months and days with zero", () => {
      const date = new Date("2025-03-05T10:30:00");
      const formatted = formatDateForAPI(date);

      expect(formatted).toBe("2025-03-05");
    });
  });

  describe("getOrdinalSuffix", () => {
    it("should return correct ordinal for 1st, 2nd, 3rd", () => {
      expect(getOrdinalSuffix(1)).toBe("st");
      expect(getOrdinalSuffix(2)).toBe("nd");
      expect(getOrdinalSuffix(3)).toBe("rd");
    });

    it("should return 'th' for 4-20", () => {
      for (let i = 4; i <= 20; i++) {
        expect(getOrdinalSuffix(i)).toBe("th");
      }
    });

    it("should handle 21st, 22nd, 23rd correctly", () => {
      expect(getOrdinalSuffix(21)).toBe("st");
      expect(getOrdinalSuffix(22)).toBe("nd");
      expect(getOrdinalSuffix(23)).toBe("rd");
    });

    it("should handle 31st correctly", () => {
      expect(getOrdinalSuffix(31)).toBe("st");
    });

    it("should return 'th' for 11th, 12th, 13th (edge cases)", () => {
      expect(getOrdinalSuffix(11)).toBe("th");
      expect(getOrdinalSuffix(12)).toBe("th");
      expect(getOrdinalSuffix(13)).toBe("th");
    });
  });

  describe("formatCardTitle", () => {
    it("should format 'This' card title correctly", () => {
      const date = new Date("2025-01-15T10:00:00");
      const title = formatCardTitle(date, "FRIDAY", "THIS");

      expect(title).toBe("This Friday the 15th");
    });

    it("should format 'Next' card title correctly", () => {
      const date = new Date("2025-01-22T10:00:00");
      const title = formatCardTitle(date, "FRIDAY", "NEXT");

      expect(title).toBe("Next Friday the 22nd");
    });

    it("should handle 1st correctly", () => {
      const date = new Date("2025-02-01T10:00:00");
      const title = formatCardTitle(date, "SATURDAY", "THIS");

      expect(title).toBe("This Saturday the 1st");
    });

    it("should handle 3rd correctly", () => {
      const date = new Date("2025-02-03T10:00:00");
      const title = formatCardTitle(date, "MONDAY", "NEXT");

      expect(title).toBe("Next Monday the 3rd");
    });

    it("should handle different weekdays", () => {
      const date = new Date("2025-01-25T10:00:00");
      const title = formatCardTitle(date, "SUNDAY", "THIS");

      expect(title).toBe("This Sunday the 25th");
    });
  });
});
