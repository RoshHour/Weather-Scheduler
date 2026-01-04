import "@testing-library/jest-dom";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock environment variables for tests
process.env.VISUAL_CROSSING_API_KEY = "test-api-key";
process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = "test-google-api-key";
