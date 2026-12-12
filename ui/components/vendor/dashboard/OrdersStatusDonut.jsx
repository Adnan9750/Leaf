"use client";

import React from "react";
import { PieChart } from "lucide-react";

const STATUS_META = [
  { key: "pending", label: "Pending", color: "#f59e0b" },
  { key: "confirmed", label: "Confirmed", color: "#3b82f6" },
  { key: "shipped", label: "Shipped", color: "#6366f1" },
  { key: "delivered", label: "Delivered", color: "#10b981" },
  { key: "cancelled", label: "Cancelled", color: "#ef4444" },
];

export default function OrdersStatusDonut({ stats = {} }) {
  const segments = STATUS_META.map((meta) => ({
    ...meta,
    value: Number(stats[meta.key] || 0),
  }));
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  const R = 62;
  const C = 2 * Math.PI * R;
  const visible = segments.filter((s) => s.value > 0 && total > 0);
  const arcs = visible.map((s, idx) => {
    const length = (s.value / total) * C;
    const offset = visible
      .slice(0, idx)
      .reduce((sum, prev) => sum + (prev.value / total) * C, 0);
    return { ...s, length, offset };
  });

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs p-5 sm:p-6 h-full">
      <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
        <PieChart className="h-4 w-4 text-emerald-600" />
        Orders by Status
      </h2>
      <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
        Fulfillment breakdown for your store
      </p>

      <div className="flex items-center gap-5 mt-5">
        <div className="relative shrink-0">
          <svg width="132" height="132" viewBox="0 0 132 132" className="-rotate-90">
            <circle cx="66" cy="66" r={R} fill="none" stroke="#f1f5f9" strokeWidth="16" />
            {arcs.map((arc) => (
              <circle
                key={arc.key}
                cx="66"
                cy="66"
                r={R}
                fill="none"
                stroke={arc.color}
                strokeWidth="16"
                strokeDasharray={`${Math.max(arc.length - 2, 0)} ${C - Math.max(arc.length - 2, 0)}`}
                strokeDashoffset={-arc.offset}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-display font-extrabold text-zinc-900 leading-none">
              {total}
            </span>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mt-1">
              Total
            </span>
          </div>
        </div>

        <ul className="flex-1 space-y-2 min-w-0">
          {segments.map((s) => {
            const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
            return (
              <li key={s.key} className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-zinc-600 min-w-0">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  <span className="truncate">{s.label}</span>
                </span>
                <span className="font-bold text-zinc-900 shrink-0">
                  {s.value}
                  <span className="text-zinc-400 font-medium"> ({pct}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {total === 0 && (
        <p className="text-[11px] text-zinc-400 font-medium mt-4 text-center">
          No orders yet — status breakdown will appear here.
        </p>
      )}
    </div>
  );
}
