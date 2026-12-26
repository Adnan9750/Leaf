"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { getProductImageUrl } from "@/components/products/ProductCard";

function isLowOrOut(p) {
  return (
    p.is_out_of_stock ||
    p.is_low_stock ||
    (p.stock != null && Number(p.stock) <= (p.low_stock_threshold ?? 5))
  );
}

export default function LowStockList({
  products = [],
  productsHref = "/vendor/products",
  subtitle = "At or below your alert threshold",
}) {
  const alerts = products.filter(isLowOrOut);
  const shown = alerts.slice(0, 6);

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden h-full flex flex-col">
      <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            Low Stock Alerts
          </h2>
          <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
            {subtitle}
          </p>
        </div>
        {alerts.length > 0 && (
          <span className="rounded-full bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 text-[11px] font-bold shrink-0">
            {alerts.length}
          </span>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-8 px-4">
          <CheckCircle2 className="h-7 w-7 text-emerald-500" />
          <p className="text-xs font-semibold text-zinc-600">All products are well stocked</p>
          <p className="text-[11px] text-zinc-400 max-w-xs">
            Products at or below their low-stock threshold will appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-100 flex-1">
          {shown.map((p) => {
            const out = p.stock === 0 || p.is_out_of_stock;
            return (
              <li key={p.id ?? p.sku ?? p.name} className="px-5 sm:px-6 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-xl bg-zinc-100 border border-zinc-200 flex items-center justify-center shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getProductImageUrl(p.image)}
                      alt={p.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-zinc-800 truncate max-w-[180px]">{p.name}</p>
                    <p className="text-[10px] text-zinc-400 font-mono">SKU: {p.sku || "N/A"}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold border shrink-0 ${
                    out
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {out ? "Out of stock" : `Low: ${p.stock} left`}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="px-5 sm:px-6 py-3 border-t border-zinc-100 bg-zinc-50/60">
        <Link
          href={productsHref}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800"
        >
          Manage inventory <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
