"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { fmtPrice } from "./RecentOrders";

export default function TopProducts({
  products = [],
  subtitle = "By units sold from your store orders",
  emptyDescription = "Best sellers will be ranked here once your products start selling.",
}) {
  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden h-full flex flex-col">
      <div className="px-5 sm:px-6 py-4 border-b border-zinc-100">
        <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-emerald-600" />
          Top Selling Products
        </h2>
        <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
          {subtitle}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-8 px-4">
          <TrendingUp className="h-7 w-7 text-zinc-300" />
          <p className="text-xs font-semibold text-zinc-500">No sales yet</p>
          <p className="text-[11px] text-zinc-400 max-w-xs">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-100 flex-1">
          {products.map((p, idx) => (
            <li key={p.productId ?? p.name} className="px-5 sm:px-6 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold shrink-0 ${
                    idx === 0
                      ? "bg-emerald-600 text-white"
                      : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-800 truncate max-w-[180px]">{p.name}</p>
                  <p className="text-[10px] text-zinc-400 font-medium">
                    {p.quantity} sold
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-zinc-900 font-mono shrink-0">
                {fmtPrice(p.revenue)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
