/**
 * Weather API Route
 *
 * POST /api/weather
 * Orchestrates weather data fetching: schedule calculation → Visual Crossing API → data mapping
 */

import { NextRequest, NextResponse } from "next/server";
import { calculateScheduleDates, formatDateForAPI } from "@/lib/schedule/scheduleCalculator";
import { fetchWeatherData, VisualCrossingError } from "@/lib/api/visualCrossingClient";
import { mapToWeatherCards } from "@/lib/api/visualCrossingMapper";
import { WeatherAPIRequest, WeatherAPIResponse, WeatherAPIError, WeatherCard } from "@/types/weather";
import { Weekday, DayPart } from "@/types/schedule";
import { format } from "date-fns";

// Helper function to create error cards when API fails
function createErrorCards(
  thisWeekday: Date,
  nextWeekday: Date,
  weekday: Weekday,
  partOfDay: DayPart,
  errorMessage: string
): [WeatherCard, WeatherCard] {
  const WEEKDAYS: Record<Weekday, { label: string }> = {
    SUNDAY: { label: "Sunday" },
    MONDAY: { label: "Monday" },
    TUESDAY: { label: "Tuesday" },
    WEDNESDAY: { label: "Wednesday" },
    THURSDAY: { label: "Thursday" },
    FRIDAY: { label: "Friday" },
    SATURDAY: { label: "Saturday" },
  };

  const getOrdinalSuffix = (day: number): string => {
    if (day > 3 && day < 21) return "th";
    switch (day % 10) {
      case 1: return "st";
      case 2: return "nd";
      case 3: return "rd";
      default: return "th";
    }
  };

  const buildErrorCard = (date: Date, kind: "THIS" | "NEXT"): WeatherCard => {
    const dayOfMonth = date.getDate();
    const ordinal = getOrdinalSuffix(dayOfMonth);
    const weekdayLabel = WEEKDAYS[weekday].label;
    const prefix = kind === "THIS" ? "This" : "Next";
    const title = `${prefix} ${weekdayLabel} the ${dayOfMonth}${ordinal}`;

    return {
      kind,
      dateISO: format(date, "yyyy-MM-dd"),
      title,
      dayPart: partOfDay,
      hasError: true,
      errorMessage,
    };
  };

  return [
    buildErrorCard(thisWeekday, "THIS"),
    buildErrorCard(nextWeekday, "NEXT"),
  ];
}

// Type guard for Weekday
function isWeekday(value: unknown): value is Weekday {
  return (
    typeof value === "string" &&
    ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].includes(value)
  );
}

// Type guard for DayPart
function isDayPart(value: unknown): value is DayPart {
  return (
    typeof value === "string" &&
    ["MORNING", "AFTERNOON", "EVENING"].includes(value)
  );
}

/**
 * Validate API request body
 */
function validateRequest(body: unknown): {
  valid: boolean;
  error?: string;
  data?: WeatherAPIRequest;
} {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Request body must be a JSON object" };
  }

  const req = body as Partial<WeatherAPIRequest>;

  // Validate location
  if (!req.location || typeof req.location !== "object") {
    return { valid: false, error: "Missing or invalid 'location' field" };
  }

  const { label, lat, lon, timezone } = req.location;

  if (!label || typeof label !== "string") {
    return { valid: false, error: "location.label must be a non-empty string" };
  }

  if (typeof lat !== "number" || !isFinite(lat)) {
    return { valid: false, error: "location.lat must be a finite number" };
  }

  if (typeof lon !== "number" || !isFinite(lon)) {
    return { valid: false, error: "location.lon must be a finite number" };
  }

  if (!timezone || typeof timezone !== "string") {
    return { valid: false, error: "location.timezone must be a non-empty string" };
  }

  // Validate weekday
  if (!isWeekday(req.weekday)) {
    return {
      valid: false,
      error: "weekday must be one of: MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY",
    };
  }

  // Validate partOfDay
  if (!isDayPart(req.partOfDay)) {
    return {
      valid: false,
      error: "partOfDay must be one of: MORNING, AFTERNOON, EVENING",
    };
  }

  // Validate weekOffset
  if (typeof req.weekOffset !== "number" || !Number.isInteger(req.weekOffset)) {
    return { valid: false, error: "weekOffset must be an integer" };
  }

  // Validate unitGroup (optional, defaults to "us")
  const unitGroup = req.unitGroup || "us";
  if (unitGroup !== "us" && unitGroup !== "metric") {
    return { valid: false, error: "unitGroup must be 'us' or 'metric'" };
  }

  return {
    valid: true,
    data: {
      location: { label, lat, lon, timezone },
      weekday: req.weekday,
      partOfDay: req.partOfDay,
      weekOffset: req.weekOffset,
      unitGroup,
    },
  };
}

/**
 * POST /api/weather
 */
export async function POST(request: NextRequest) {
  // Parse request body
  const body = await request.json().catch(() => null);

  // Validate request
  const validation = validateRequest(body);
  if (!validation.valid || !validation.data) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_REQUEST",
          message: validation.error || "Invalid request",
        },
      } as WeatherAPIError,
      { status: 400 }
    );
  }

  const { location, weekday, partOfDay, weekOffset, unitGroup } = validation.data;

  try {

    // Step 1: Calculate schedule dates
    const { thisWeekday, nextWeekday } = calculateScheduleDates(
      weekday,
      weekOffset,
      location.timezone
    );

    // Format dates for Visual Crossing API
    const date1 = formatDateForAPI(thisWeekday);
    const date2 = formatDateForAPI(nextWeekday);

    // Step 2: Fetch weather data from Visual Crossing
    const vcResponse = await fetchWeatherData({
      locationName: location.label,
      date1,
      date2,
      unitGroup,
    });

    // Step 3: Map to frontend-ready weather cards
    const cards = mapToWeatherCards(
      vcResponse,
      partOfDay,
      weekday,
      thisWeekday,
      nextWeekday
    );

    // Build response
    const response: WeatherAPIResponse = {
      meta: {
        resolvedAddress: vcResponse.resolvedAddress,
        timezone: location.timezone,
        unitGroup,
        weekOffset,
        weekday,
        partOfDay,
      },
      cards,
    };

    // Return with no-store header (no caching as per requirements)
    return NextResponse.json(response, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    // Handle Visual Crossing API errors
    if (error instanceof VisualCrossingError) {
      // Special handling for rate limit (429)
      if (error.statusCode === 429) {
        return NextResponse.json(
          {
            error: {
              code: "RATE_LIMIT_EXCEEDED",
              message: "Maximum daily usage limit reached, please try again later",
            },
          } as WeatherAPIError,
          { status: 429 }
        );
      }

      // Calculate dates for error cards (other errors)
      const { thisWeekday, nextWeekday } = calculateScheduleDates(
        weekday,
        weekOffset,
        location.timezone
      );

      const errorMessage =
        error.statusCode === 401 || error.statusCode === 403
          ? "Weather service authentication failed"
          : "Weather provider did not return data. Please try again later.";

      const cards = createErrorCards(
        thisWeekday,
        nextWeekday,
        weekday,
        partOfDay,
        errorMessage
      );

      const response: WeatherAPIResponse = {
        meta: {
          resolvedAddress: location.label,
          timezone: location.timezone,
          unitGroup,
          weekOffset,
          weekday,
          partOfDay,
        },
        cards,
      };

      return NextResponse.json(response, {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    // Handle generic errors
    console.error("Unexpected error in weather API:", error);

    // Calculate dates for error cards
    const { thisWeekday, nextWeekday } = calculateScheduleDates(
      weekday,
      weekOffset,
      location.timezone
    );

    const cards = createErrorCards(
      thisWeekday,
      nextWeekday,
      weekday,
      partOfDay,
      "An unexpected error occurred. Please try again later."
    );

    const response: WeatherAPIResponse = {
      meta: {
        resolvedAddress: location.label,
        timezone: location.timezone,
        unitGroup,
        weekOffset,
        weekday,
        partOfDay,
      },
      cards,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }
}
