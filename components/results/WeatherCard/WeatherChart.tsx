/**
 * WeatherChart Component
 *
 * Line/bar chart displaying weather metrics over time using Recharts
 */

"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { WeatherChartData } from "@/types/weather";
import { MetricToggles } from "./MetricToggles";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    payload: {
      time: string;
    };
  }>;
}

// Custom tooltip component with colored labels
function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div
        style={{
          backgroundColor: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: "6px",
          padding: "8px 12px",
        }}
      >
        <p style={{ color: data.color, margin: 0, fontSize: "12px", fontWeight: 500 }}>
          {data.payload.time}
        </p>
        <p style={{ color: data.color, margin: 0, fontSize: "14px", fontWeight: 600 }}>
          {data.name}: {data.value}
        </p>
      </div>
    );
  }
  return null;
}

export interface WeatherChartProps {
  chartData: WeatherChartData;
}

export function WeatherChart({ chartData }: WeatherChartProps) {
  // Only one metric can be selected at a time
  const [selectedMetric, setSelectedMetric] = useState<"temp" | "windspeed" | "precipprob">("temp");

  const handleToggle = (metric: "temp" | "windspeed" | "precipprob") => {
    // Set the selected metric (radio button behavior)
    setSelectedMetric(metric);
  };

  // Convert to the format MetricToggles expects
  const enabledMetrics = {
    temp: selectedMetric === "temp",
    windspeed: selectedMetric === "windspeed",
    precipprob: selectedMetric === "precipprob",
  };

  // Transform data for Recharts format
  const data = chartData.times.map((time, index) => ({
    time,
    temp: chartData.series.temp[index],
    windspeed: chartData.series.windspeed[index],
    precipprob: chartData.series.precipprob[index],
  }));

  // Calculate Y-axis domain for selected metric (min-2 to max+2)
  const selectedData = chartData.series[selectedMetric];
  const min = Math.min(...selectedData);
  const max = Math.max(...selectedData);
  const yAxisDomain: [number, number] = [min - 2, max + 2];

  return (
    <div className="space-y-4">
      {/* Metric toggles */}
      <MetricToggles enabledMetrics={enabledMetrics} onToggle={handleToggle} />

      {/* Chart */}
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            key={selectedMetric}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 12, fill: "#6b7280" }}
              tickLine={false}
              stroke="#9ca3af"
            />
            <YAxis
              domain={yAxisDomain}
              tick={{ fontSize: 12, fill: "#6b7280" }}
              tickLine={false}
              axisLine={false}
              stroke="#9ca3af"
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: "12px" }}
              iconType="line"
            />

            {/* Render only the selected metric */}
            {selectedMetric === "temp" && (
              <Line
                type="monotone"
                dataKey="temp"
                name="Temp (°F)"
                stroke="#f97316"
                strokeWidth={3}
                dot={{ r: 4, fill: "#f97316" }}
                activeDot={{ r: 6, fill: "#f97316" }}
              />
            )}

            {selectedMetric === "windspeed" && (
              <Line
                type="monotone"
                dataKey="windspeed"
                name="Wind (mph)"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4, fill: "#3b82f6" }}
                activeDot={{ r: 6, fill: "#3b82f6" }}
              />
            )}

            {selectedMetric === "precipprob" && (
              <Line
                type="monotone"
                dataKey="precipprob"
                name="Rain (%)"
                stroke="#06b6d4"
                strokeWidth={3}
                dot={{ r: 4, fill: "#06b6d4" }}
                activeDot={{ r: 6, fill: "#06b6d4" }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
