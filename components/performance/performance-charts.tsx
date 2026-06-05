"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export interface SeriesPoint {
  label: string;
  anwahlen: number;
  gespraeche: number;
  terminiert: number;
  closings: number;
  gespraechsquote: number;
  terminierungsquote: number;
  closingrate: number;
}

const tooltipStyle = {
  background: "oklch(0.2 0.007 256)",
  border: "1px solid oklch(0.3 0.008 256)",
  borderRadius: 10,
  fontSize: 12,
  color: "#e7e8ea",
} as const;

const axis = { stroke: "oklch(0.6 0.01 256)", fontSize: 11 };

export function PerformanceCharts({ data }: { data: SeriesPoint[] }) {
  if (data.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-56 items-center justify-center pt-6 text-sm text-muted-foreground">
          Noch keine Daten in diesem Zeitraum.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Quotenentwicklung</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid stroke="oklch(0.27 0.008 256)" vertical={false} />
              <XAxis dataKey="label" {...axis} tickLine={false} axisLine={false} />
              <YAxis
                {...axis}
                tickLine={false}
                axisLine={false}
                unit="%"
                domain={[0, 100]}
              />
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => `${value}%`} />
              <Line
                type="monotone"
                dataKey="gespraechsquote"
                name="Gesprächsquote"
                stroke="#7c9cf5"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="terminierungsquote"
                name="Terminierung"
                stroke="#5bc8a5"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="closingrate"
                name="Closingrate"
                stroke="#e0b341"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Absolute Zahlen</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
              <CartesianGrid stroke="oklch(0.27 0.008 256)" vertical={false} />
              <XAxis dataKey="label" {...axis} tickLine={false} axisLine={false} />
              <YAxis {...axis} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "oklch(0.27 0.008 256 / 0.4)" }} />
              <Bar dataKey="anwahlen" name="Anwahlen" fill="#3a4569" radius={[3, 3, 0, 0]} />
              <Bar dataKey="gespraeche" name="Gespräche" fill="#5b6aa5" radius={[3, 3, 0, 0]} />
              <Bar dataKey="terminiert" name="Terminiert" fill="#7c9cf5" radius={[3, 3, 0, 0]} />
              <Bar dataKey="closings" name="Closings" fill="#5bc8a5" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
