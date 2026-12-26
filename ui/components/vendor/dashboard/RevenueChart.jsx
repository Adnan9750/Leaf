"use client";

import React from "react";
import { BarChart3 } from "lucide-react";

function fmtCompact(value) {
  const n = Number(value || 0);
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

export default function RevenueChart({
  data = [],
  subtitle = "Your store sales (cancelled orders excluded)",
  emptyDescription = "Once customers buy from your store, daily revenue will appear here.",
}) {
  const maxRevenue = Math.max(...data.map((d) => Number(d.revenue || 0)), 0);
  const hasRevenue = maxRevenue > 0;
  const totalRevenue = data.reduce((sum, d) => sum + Number(d.revenue || 0), 0);
  const totalOrders = data.reduce((sum, d) => sum + Number(d.orders || 0), 0);

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs p-5 sm:p-6 h-full">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-600" />
            Revenue — Last 7 Days
          </h2>
          <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
            {subtitle}
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-display font-extrabold text-zinc-900 leading-none">
            PKR {totalRevenue.toLocaleString("en-US")}
          </p>
          <p className="text-[11px] text-zinc-400 font-medium mt-1">
            {totalOrders} order{totalOrders === 1 ? "" : "s"} this week
          </p>
        </div>
      </div>

      {!hasRevenue ? (
        <div className="h-44 flex flex-col items-center justify-center text-center gap-2 mt-4 rounded-2xl bg-zinc-50/70 border border-dashed border-zinc-200">
          <BarChart3 className="h-7 w-7 text-zinc-300" />
          <p className="text-xs font-semibold text-zinc-500">No revenue in the last 7 days</p>
          <p className="text-[11px] text-zinc-400 max-w-xs">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex items-end gap-2 sm:gap-3 h-44 px-1">
            {data.map((day) => {
              const revenue = Number(day.revenue || 0);
              const heightPct = maxRevenue > 0 ? Math.max((revenue / maxRevenue) * 100, revenue > 0 ? 4 : 0) : 0;
              return (
                <div
                  key={day.key}
                  className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full group"
                  title={`${day.label}: PKR ${revenue.toLocaleString("en-US")} • ${day.orders} order(s)`}
                >
                  <span
                    className={`text-[10px] font-bold transition-opacity ${
                      revenue > 0 ? "text-emerald-700 opacity-0 group-hover:opacity-100" : "opacity-0"
                    }`}
                  >
                    {fmtCompact(revenue)}
                  </span>
                  <div className="w-full flex items-end flex-1">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-xl transition-all duration-300 group-hover:brightness-110 ${
                        revenue > 0
                          ? "bg-gradient-to-t from-emerald-600 to-emerald-400"
                          : "bg-zinc-100"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2 sm:gap-3 px-1 mt-2 pt-2 border-t border-zinc-100">
            {data.map((day) => (
              <div key={day.key} className="flex-1 text-center">
                <p className="text-[10px] font-bold text-zinc-500">{day.label}</p>
                <p className="text-[10px] text-zinc-400 font-medium">{day.orders} ord</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
