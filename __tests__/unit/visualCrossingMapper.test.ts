import { describe, it, expect } from "vitest";
import {
  filterHoursByDayPart,
  aggregateWeatherSummary,
  buildChartData,
  mapToWeatherCards,
} from "@/lib/api/visualCrossingMapper";
import {
  VisualCrossingHour,
  VisualCrossingResponse,
} from "@/types/weather";

// Mock hourly data helper
function createMockHour(
  hour: number,
  temp: number,
  windspeed: number,
  precipprob: number,
  icon: string = "clear-day",
  conditions: string = "Clear"
): VisualCrossingHour {
  const hourStr = hour.toString().padStart(2, "0");
  return {
    datetime: `${hourStr}:00:00`,
    datetimeEpoch: 0,
    temp,
    windspeed,
    precipprob,
    icon,
    conditions,
  };
}

describe("visualCrossingMapper", () => {
  describe("filterHoursByDayPart", () => {
    const hours: VisualCrossingHour[] = [
      createMockHour(6, 60, 5, 0), // Before morning
      createMockHour(8, 65, 6, 0), // Morning start
      createMockHour(10, 70, 7, 0), // Morning
      createMockHour(11, 72, 8, 0), // Morning end
      createMockHour(12, 75, 10, 5), // Afternoon start
      createMockHour(14, 78, 12, 10), // Afternoon
      createMockHour(16, 76, 11, 8), // Afternoon end
      createMockHour(17, 74, 10, 5), // Evening start
      createMockHour(19, 70, 8, 0), // Evening
      createMockHour(20, 68, 7, 0), // Evening end
      createMockHour(21, 65, 6, 0), // After evening
    ];

    it("should filter hours for MORNING (8-12)", () => {
      const filtered = filterHoursByDayPart(hours, "MORNING");

      // Morning is 8-12 exclusive end, so includes hours 8, 9, 10, 11
      expect(filtered).toHaveLength(3);
      expect(filtered.map((h) => h.datetime)).toEqual([
        "08:00:00",
        "10:00:00",
        "11:00:00",
      ]);
    });

    it("should filter hours for AFTERNOON (12-17)", () => {
      const filtered = filterHoursByDayPart(hours, "AFTERNOON");

      // Afternoon is 12-17 exclusive end, so includes hours 12, 13, 14, 15, 16
      expect(filtered).toHaveLength(3);
      expect(filtered.map((h) => h.datetime)).toEqual([
        "12:00:00",
        "14:00:00",
        "16:00:00",
      ]);
    });

    it("should filter hours for EVENING (17-21)", () => {
      const filtered = filterHoursByDayPart(hours, "EVENING");

      // Evening is 17-21 exclusive end, so includes hours 17, 18, 19, 20
      expect(filtered).toHaveLength(3);
      expect(filtered.map((h) => h.datetime)).toEqual([
        "17:00:00",
        "19:00:00",
        "20:00:00",
      ]);
    });

    it("should return empty array if no hours match", () => {
      const emptyHours: VisualCrossingHour[] = [
        createMockHour(22, 60, 5, 0),
        createMockHour(23, 58, 4, 0),
      ];

      const filtered = filterHoursByDayPart(emptyHours, "MORNING");

      expect(filtered).toHaveLength(0);
    });
  });

  describe("aggregateWeatherSummary", () => {
    it("should calculate average temperature (rounded)", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 0),
        createMockHour(13, 75, 12, 5),
        createMockHour(14, 78, 15, 10),
      ];

      const summary = aggregateWeatherSummary(hours);

      // Average: (70 + 75 + 78) / 3 = 74.33... → 74
      expect(summary.temp).toBe(74);
    });

    it("should calculate average wind speed (rounded)", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 0),
        createMockHour(13, 75, 12, 5),
        createMockHour(14, 78, 14, 10),
      ];

      const summary = aggregateWeatherSummary(hours);

      // Average: (10 + 12 + 14) / 3 = 12
      expect(summary.windSpeed).toBe(12);
    });

    it("should find maximum precipitation probability", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 5),
        createMockHour(13, 75, 12, 15), // Max
        createMockHour(14, 78, 14, 10),
      ];

      const summary = aggregateWeatherSummary(hours);

      expect(summary.precipProb).toBe(15);
    });

    it("should return 'no rain' when precip prob < 5%", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 0),
        createMockHour(13, 75, 12, 2),
        createMockHour(14, 78, 14, 3),
      ];

      const summary = aggregateWeatherSummary(hours);

      expect(summary.precipText).toBe("no rain");
    });

    it("should return percentage when precip prob >= 5%", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 5),
        createMockHour(13, 75, 12, 20),
        createMockHour(14, 78, 14, 10),
      ];

      const summary = aggregateWeatherSummary(hours);

      expect(summary.precipText).toBe("20% chance rain");
    });

    it("should find mode (most common) icon", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 0, "clear-day", "Clear"),
        createMockHour(13, 75, 12, 0, "partly-cloudy-day", "Partly Cloudy"),
        createMockHour(14, 78, 14, 0, "clear-day", "Clear"), // Mode
      ];

      const summary = aggregateWeatherSummary(hours);

      expect(summary.icon).toBe("clear-day");
    });

    it("should find mode conditions", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 0, "clear-day", "Clear"),
        createMockHour(13, 75, 12, 0, "clear-day", "Clear"),
        createMockHour(14, 78, 14, 0, "partly-cloudy-day", "Partly Cloudy"),
      ];

      const summary = aggregateWeatherSummary(hours);

      expect(summary.conditions).toBe("Clear");
    });

    it("should throw error for empty hours array", () => {
      expect(() => aggregateWeatherSummary([])).toThrow(
        "Cannot aggregate empty hourly data"
      );
    });
  });

  describe("buildChartData", () => {
    it("should extract time labels in 12-hour format", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 0),
        createMockHour(13, 75, 12, 5),
        createMockHour(14, 78, 14, 10),
      ];

      const chart = buildChartData(hours);

      expect(chart.times).toEqual(["12 pm", "1 pm", "2 pm"]);
    });

    it("should extract temperature series (rounded)", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70.4, 10, 0),
        createMockHour(13, 75.6, 12, 5),
        createMockHour(14, 78.2, 14, 10),
      ];

      const chart = buildChartData(hours);

      expect(chart.series.temp).toEqual([70, 76, 78]);
    });

    it("should extract wind speed series (rounded)", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10.3, 0),
        createMockHour(13, 75, 12.7, 5),
        createMockHour(14, 78, 14.1, 10),
      ];

      const chart = buildChartData(hours);

      expect(chart.series.windspeed).toEqual([10, 13, 14]);
    });

    it("should extract precipitation probability series (rounded)", () => {
      const hours: VisualCrossingHour[] = [
        createMockHour(12, 70, 10, 5.4),
        createMockHour(13, 75, 12, 10.6),
        createMockHour(14, 78, 14, 15.2),
      ];

      const chart = buildChartData(hours);

      expect(chart.series.precipprob).toEqual([5, 11, 15]);
    });

    it("should throw error for empty hours array", () => {
      expect(() => buildChartData([])).toThrow(
        "Cannot build chart from empty hourly data"
      );
    });
  });

  describe("mapToWeatherCards", () => {
    const mockVCResponse: VisualCrossingResponse = {
      queryCost: 1,
      latitude: 37.76,
      longitude: -122.43,
      resolvedAddress: "37.76,-122.43",
      address: "37.76,-122.43",
      timezone: "America/Los_Angeles",
      tzoffset: -8,
      days: [
        {
          datetime: "2025-01-10",
          datetimeEpoch: 0,
          temp: 72,
          windspeed: 10,
          precipprob: 5,
          icon: "clear-day",
          conditions: "Clear",
          hours: [
            createMockHour(8, 65, 5, 0, "clear-day", "Clear"),
            createMockHour(9, 68, 6, 0, "clear-day", "Clear"),
            createMockHour(10, 70, 7, 0, "clear-day", "Clear"),
            createMockHour(11, 72, 8, 0, "clear-day", "Clear"),
          ],
        },
        {
          datetime: "2025-01-17",
          datetimeEpoch: 0,
          temp: 68,
          windspeed: 8,
          precipprob: 10,
          icon: "partly-cloudy-day",
          conditions: "Partly Cloudy",
          hours: [
            createMockHour(8, 62, 4, 5, "partly-cloudy-day", "Partly Cloudy"),
            createMockHour(9, 65, 5, 8, "partly-cloudy-day", "Partly Cloudy"),
            createMockHour(10, 67, 6, 10, "partly-cloudy-day", "Partly Cloudy"),
            createMockHour(11, 68, 7, 12, "partly-cloudy-day", "Partly Cloudy"),
          ],
        },
      ],
    };

    it("should map Visual Crossing response to two weather cards", () => {
      // Use explicit timezone to avoid date shifting
      const thisDate = new Date("2025-01-10T12:00:00");
      const nextDate = new Date("2025-01-17T12:00:00");

      const [thisCard, nextCard] = mapToWeatherCards(
        mockVCResponse,
        "MORNING",
        "FRIDAY",
        thisDate,
        nextDate
      );

      expect(thisCard.kind).toBe("THIS");
      expect(thisCard.dateISO).toBe("2025-01-10");
      expect(thisCard.title).toBe("This Friday the 10th");

      expect(nextCard.kind).toBe("NEXT");
      expect(nextCard.dateISO).toBe("2025-01-17");
      expect(nextCard.title).toBe("Next Friday the 17th");
    });

    it("should correctly aggregate summary for each card", () => {
      const thisDate = new Date("2025-01-10T12:00:00");
      const nextDate = new Date("2025-01-17T12:00:00");

      const [thisCard, nextCard] = mapToWeatherCards(
        mockVCResponse,
        "MORNING",
        "FRIDAY",
        thisDate,
        nextDate
      );

      // This Friday: temps [65, 68, 70, 72] → avg 68.75 → 69
      expect(thisCard.summary.temp).toBe(69);
      expect(thisCard.summary.icon).toBe("clear-day");
      expect(thisCard.summary.conditions).toBe("Clear");

      // Next Friday: temps [62, 65, 67, 68] → avg 65.5 → 66
      expect(nextCard.summary.temp).toBe(66);
      expect(nextCard.summary.icon).toBe("partly-cloudy-day");
      expect(nextCard.summary.conditions).toBe("Partly Cloudy");
    });

    it("should correctly build chart data for each card", () => {
      const thisDate = new Date("2025-01-10T12:00:00");
      const nextDate = new Date("2025-01-17T12:00:00");

      const [thisCard, nextCard] = mapToWeatherCards(
        mockVCResponse,
        "MORNING",
        "FRIDAY",
        thisDate,
        nextDate
      );

      expect(thisCard.chart.times).toEqual(["8 am", "9 am", "10 am", "11 am"]);
      expect(thisCard.chart.series.temp).toEqual([65, 68, 70, 72]);

      expect(nextCard.chart.times).toEqual(["8 am", "9 am", "10 am", "11 am"]);
      expect(nextCard.chart.series.temp).toEqual([62, 65, 67, 68]);
    });

    it("should throw error if required date is missing from response", () => {
      const thisDate = new Date("2025-01-10");
      const nextDate = new Date("2025-01-24"); // Not in mock response

      expect(() =>
        mapToWeatherCards(
          mockVCResponse,
          "MORNING",
          "FRIDAY",
          thisDate,
          nextDate
        )
      ).toThrow("Visual Crossing response missing required dates");
    });
  });
});
