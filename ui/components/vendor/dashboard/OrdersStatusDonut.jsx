"use client";

import React, { useMemo } from "react";
import { PieChart as PieChartIcon } from "lucide-react";
import { Label, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const STATUS_META = [
  { key: "pending", label: "Pending", color: "#f59e0b" },
  { key: "confirmed", label: "Confirmed", color: "#3b82f6" },
  { key: "shipped", label: "Shipped", color: "#6366f1" },
  { key: "delivered", label: "Delivered", color: "#10b981" },
  { key: "cancelled", label: "Cancelled", color: "#ef4444" },
];

const chartConfig = {
  value: { label: "Orders" },
  pending: { label: "Pending", color: "#f59e0b" },
  confirmed: { label: "Confirmed", color: "#3b82f6" },
  shipped: { label: "Shipped", color: "#6366f1" },
  delivered: { label: "Delivered", color: "#10b981" },
  cancelled: { label: "Cancelled", color: "#ef4444" },
};

export default function OrdersStatusDonut({
  stats = {},
  subtitle = "Fulfillment breakdown for your store",
}) {
  const segments = useMemo(
    () =>
      STATUS_META.map((meta) => ({
        ...meta,
        value: Number(stats[meta.key] || 0),
        fill: meta.color,
      })),
    [stats]
  );

  const total = useMemo(
    () => segments.reduce((sum, s) => sum + s.value, 0),
    [segments]
  );

  const chartData = useMemo(() => {
    const active = segments.filter((s) => s.value > 0);
    if (active.length === 0) {
      return [{ key: "empty", label: "No Orders", value: 1, fill: "#f1f5f9" }];
    }
    return active;
  }, [segments]);

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs p-5 sm:p-6 h-full flex flex-col">
      <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
        <PieChartIcon className="h-4 w-4 text-emerald-600" />
        Orders by Status
      </h2>
      <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
        {subtitle}
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-5 mt-4 flex-1">
        <div className="w-[160px] h-[160px] shrink-0">
          <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square w-full h-full"
          >
            <PieChart>
              {total > 0 && (
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel nameKey="key" />}
                />
              )}
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="key"
                innerRadius={48}
                outerRadius={70}
                paddingAngle={total > 0 ? 2 : 0}
                cornerRadius={total > 0 ? 4 : 0}
                strokeWidth={0}
                isAnimationActive={true}
              >
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy - 4}
                            className="fill-zinc-900 text-2xl font-display font-extrabold"
                          >
                            {total}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 16}
                            className="fill-zinc-400 text-[10px] font-bold uppercase tracking-wider"
                          >
                            Total
                          </tspan>
                        </text>
                      );
                    }
                    return null;
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        </div>

        <ul className="flex-1 w-full space-y-2 min-w-0">
          {segments.map((s) => {
            const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
            return (
              <li key={s.key} className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-zinc-600 min-w-0">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="truncate">{s.label}</span>
                </span>
                <span className="font-bold text-zinc-900 shrink-0 tabular-nums">
                  {s.value}
                  <span className="text-zinc-400 font-medium"> ({pct}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {total === 0 && (
        <p className="text-[11px] text-zinc-400 font-medium mt-3 text-center">
          No orders yet — status breakdown will appear here.
        </p>
      )}
    </div>
  );
}
