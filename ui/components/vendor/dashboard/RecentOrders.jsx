"use client";

import React from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight, User } from "lucide-react";
import { formatOrderNumber } from "@/lib/order";

export const ORDER_STATUS_BADGE = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/80",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200/80",
  shipped: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  cancelled: "bg-red-50 text-red-700 border-red-200/80",
};

export function fmtPrice(val) {
  if (val == null || val === "") return "PKR 0";
  const num = Number(val);
  if (!Number.isFinite(num)) return `PKR ${val}`;
  return `PKR ${num.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatDate(isoStr) {
  if (!isoStr) return "—";
  try {
    return new Date(isoStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return isoStr;
  }
}

export default function RecentOrders({
  orders = [],
  ordersHref = "/vendor/orders",
  subtitle = "Latest orders containing your products",
  emptyDescription = "New store orders will show up here as soon as customers check out.",
  useTotalAmount = false,
}) {
  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden h-full flex flex-col">
      <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-emerald-600" />
            Recent Orders
          </h2>
          <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
            {subtitle}
          </p>
        </div>
        <Link
          href={ordersHref}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 shrink-0"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-10 px-4">
          <ShoppingBag className="h-7 w-7 text-zinc-300" />
          <p className="text-xs font-semibold text-zinc-500">No orders yet</p>
          <p className="text-[11px] text-zinc-400 max-w-xs">
            {emptyDescription}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-100 flex-1">
          {orders.map((order) => {
            const badge =
              ORDER_STATUS_BADGE[order.status] || ORDER_STATUS_BADGE.pending;
            const amount = useTotalAmount
              ? (order.total_amount ?? order.vendor_subtotal)
              : (order.vendor_subtotal ?? order.total_amount);
            const itemsCount =
              order.items_count ??
              (order.items || []).reduce((sum, i) => sum + Number(i.quantity || 0), 0);
            return (
              <li key={order.id} className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-zinc-900 font-mono">
                    {formatOrderNumber(order)}
                  </p>
                  <p className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5 truncate">
                    <User className="h-3 w-3 text-zinc-400 shrink-0" />
                    <span className="truncate">{order.full_name}</span>
                    <span className="text-zinc-300 shrink-0">•</span>
                    <span className="shrink-0">{formatDate(order.created_at)}</span>
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    {itemsCount} item{itemsCount === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-1.5">
                  <p className="text-xs font-bold text-zinc-900 font-mono">{fmtPrice(amount)}</p>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${badge}`}>
                    {order.status}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
