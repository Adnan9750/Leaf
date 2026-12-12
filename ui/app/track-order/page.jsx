"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  AlertCircle,
  Loader2,
  MapPin,
  Phone,
  Mail,
  User,
  Leaf,
  RefreshCw,
  ArrowLeft,
  Store,
  FileText,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrderStore } from "@/store/orderStore";
import { formatPrice, getProductImageUrl } from "@/components/products/ProductCard";

const STATUS_META = {
  pending: {
    label: "Pending",
    description: "Your order has been received and is awaiting confirmation.",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
    icon: Clock,
    stepIndex: 0,
  },
  confirmed: {
    label: "Confirmed",
    description: "Your order is verified and being prepared for dispatch.",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500",
    icon: CheckCircle2,
    stepIndex: 1,
  },
  shipped: {
    label: "Shipped",
    description: "Your package is on the way to your delivery address.",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dotClass: "bg-indigo-500",
    icon: Truck,
    stepIndex: 2,
  },
  delivered: {
    label: "Delivered",
    description: "Your order has been delivered. Thank you for shopping with LeafLens!",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
    icon: CheckCircle2,
    stepIndex: 3,
  },
  cancelled: {
    label: "Cancelled",
    description: "This order has been cancelled.",
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    dotClass: "bg-red-500",
    icon: XCircle,
    stepIndex: -1,
  },
};

const PROGRESS_STEPS = [
  {
    key: "pending",
    title: "Order Placed",
    subtitle: "Received & awaiting confirmation",
    icon: Clock,
  },
  {
    key: "confirmed",
    title: "Confirmed",
    subtitle: "Verified & packing",
    icon: Package,
  },
  {
    key: "shipped",
    title: "Shipped",
    subtitle: "Out for delivery",
    icon: Truck,
  },
  {
    key: "delivered",
    title: "Delivered",
    subtitle: "Completed (COD)",
    icon: CheckCircle2,
  },
];

function formatDateTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function TrackOrderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId") || "";

  const [orderInput, setOrderInput] = useState(initialOrderId);
  const {
    trackedOrder,
    isTracking,
    trackError,
    fetchOrderById,
    clearTrackedOrder,
  } = useOrderStore();

  useEffect(() => {
    if (initialOrderId) {
      fetchOrderById(initialOrderId);
    } else {
      clearTrackedOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanId = orderInput.trim().replace(/^#/, "");
    const res = await fetchOrderById(cleanId);
    if (res.success) {
      router.replace(`/track-order?orderId=${cleanId}`, { scroll: false });
    }
  };

  const handleRefresh = () => {
    if (trackedOrder?.id) {
      fetchOrderById(trackedOrder.id);
    }
  };

  const handleReset = () => {
    setOrderInput("");
    clearTrackedOrder();
    router.replace("/track-order", { scroll: false });
  };

  const statusInfo = trackedOrder
    ? STATUS_META[trackedOrder.status] || STATUS_META.pending
    : null;
  const StatusIcon = statusInfo?.icon || Clock;

  return (
    <div className="min-h-screen bg-husk/40 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Link */}
        {/* <div className="flex items-center justify-between">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold text-canopy/80 hover:text-canopy transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Store
          </Link>
        </div> */}

        {/* Lookup Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200/80 space-y-5">
          <div className="space-y-1.5 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-fern/15 text-fern uppercase tracking-wider">
              <Package className="w-3.5 h-3.5" />
              Order Tracking
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-canopy">
              Track Your Order
            </h1>
            <p className="text-sm text-soil/80">
              Enter your order number (for example <span className="font-semibold text-canopy">12</span> or{" "}
              <span className="font-semibold text-canopy">#12</span>) to check live status and order details.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-sm select-none">
                #
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                placeholder="Enter order number (e.g. 12)"
                aria-label="Order Number"
                className="w-full h-12 pl-9 pr-4 rounded-2xl border border-zinc-200 bg-zinc-50/60 text-sm font-medium text-canopy placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-fern/30 focus:border-fern transition-all"
              />
            </div>
            <Button
              type="submit"
              disabled={isTracking}
              className="h-12 px-7 rounded-2xl bg-canopy text-husk hover:bg-canopy/90 font-bold text-sm shadow-sm cursor-pointer disabled:opacity-60"
            >
              {isTracking ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Searching...
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Track Order
                </span>
              )}
            </Button>
          </form>

          {trackError && (
            <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-700">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
              <div className="space-y-0.5">
                <p className="font-semibold">Unable to find order</p>
                <p className="text-xs text-red-600/90">
                  {typeof trackError === "string"
                    ? trackError
                    : "Please verify your order number and try again."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isTracking && !trackedOrder && (
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200/80 animate-pulse space-y-6">
            <div className="flex justify-between items-center">
              <div className="h-7 w-40 bg-zinc-200 rounded-xl" />
              <div className="h-7 w-28 bg-zinc-200 rounded-full" />
            </div>
            <div className="h-24 bg-zinc-100 rounded-2xl" />
            <div className="h-44 bg-zinc-100 rounded-2xl" />
          </div>
        )}

        {/* Order Details Result */}
        {trackedOrder && statusInfo && (
          <div className="space-y-6">
            {/* Order Status & Progress Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200/80 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-2xl font-display font-bold text-canopy">
                      Order #{trackedOrder.id}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.badgeClass}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusInfo.label}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">
                    Placed on {formatDateTime(trackedOrder.created_at)} • Last updated{" "}
                    {formatDateTime(trackedOrder.updated_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRefresh}
                    disabled={isTracking}
                    className="rounded-xl border-zinc-200 text-canopy hover:bg-zinc-50 text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${isTracking ? "animate-spin" : ""}`} />
                    Refresh Status
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    className="rounded-xl text-zinc-500 hover:text-canopy text-xs font-semibold cursor-pointer"
                  >
                    Clear
                  </Button>
                </div>
              </div>

              {/* Status Banner / Progress Stepper */}
              {trackedOrder.status === "cancelled" ? (
                <div className="rounded-2xl bg-red-50/80 border border-red-200 p-4 flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-red-800">Order Cancelled</p>
                    <p className="text-xs text-red-600 mt-0.5">{statusInfo.description}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-soil/90 font-medium">{statusInfo.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const StepIcon = step.icon;
                      const isCompleted = statusInfo.stepIndex > idx;
                      const isCurrent = statusInfo.stepIndex === idx;
                      const isActive = isCompleted || isCurrent;

                      return (
                        <div
                          key={step.key}
                          className={`rounded-2xl p-4 border transition-all ${
                            isCurrent
                              ? "border-fern bg-emerald-50/60 shadow-2xs"
                              : isCompleted
                              ? "border-emerald-200 bg-emerald-50/30"
                              : "border-zinc-200/80 bg-zinc-50/60 opacity-65"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                                isActive
                                  ? "bg-fern text-white"
                                  : "bg-zinc-200/80 text-zinc-500"
                              }`}
                            >
                              <StepIcon className="w-4 h-4" />
                            </div>
                            {isCompleted && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                Done
                              </span>
                            )}
                            {isCurrent && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-fern bg-fern/15 px-2 py-0.5 rounded-full">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-canopy">{step.title}</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                            {step.subtitle}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Ordered Items & Shipping Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Items List */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-sm border border-zinc-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Ordered Items ({trackedOrder.items_count ?? trackedOrder.items?.length ?? 0})
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                    <Truck className="w-3.5 h-3.5 text-emerald-600" />
                    Cash on Delivery
                  </span>
                </div>

                <div className="divide-y divide-zinc-100">
                  {trackedOrder.items?.map((item) => {
                    const imgUrl = getProductImageUrl(item.product_image);
                    return (
                      <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          {imgUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imgUrl}
                              alt={item.product_name}
                              className="w-14 h-14 rounded-2xl object-cover border border-zinc-200 bg-white shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-2xl bg-mist/50 flex items-center justify-center text-fern shrink-0">
                              <Leaf className="w-6 h-6" />
                            </div>
                          )}
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-sm font-bold text-canopy truncate">
                              {item.product_name}
                            </p>
                            <p className="text-xs text-zinc-500">
                              Qty: {item.quantity} × {formatPrice(item.price)}
                              {item.pack_size && item.unit
                                ? ` • ${item.pack_size} ${item.unit}`
                                : ""}
                            </p>
                            {item.vendor_name && (
                              <p className="text-[11px] text-zinc-400 inline-flex items-center gap-1">
                                <Store className="w-3 h-3" />
                                {item.vendor_name}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="text-sm font-bold text-canopy shrink-0">
                          {formatPrice(item.subtotal)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-zinc-200 pt-4 flex items-center justify-between">
                  <span className="font-bold text-canopy text-sm">Total Amount (COD)</span>
                  <span className="text-xl font-bold font-display text-canopy">
                    {formatPrice(trackedOrder.total_amount)}
                  </span>
                </div>
              </div>

              {/* Delivery Details */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-zinc-200/80 space-y-4 h-fit">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Delivery Details
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <User className="w-4 h-4 text-fern shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-zinc-400">Recipient</p>
                      <p className="font-semibold text-canopy">{trackedOrder.full_name}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-fern shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-zinc-400">Phone</p>
                      <p className="font-medium text-zinc-700">{trackedOrder.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-fern shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-zinc-400">Email</p>
                      <p className="font-medium text-zinc-700 break-all">{trackedOrder.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-fern shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-zinc-400">Shipping Address</p>
                      <p className="text-zinc-700 leading-relaxed">{trackedOrder.address}</p>
                    </div>
                  </div>

                  {trackedOrder.notes && (
                    <div className="flex items-start gap-3 pt-1">
                      <FileText className="w-4 h-4 text-fern shrink-0 mt-0.5" />
                      <div className="w-full">
                        <p className="text-xs text-zinc-400">Order Notes</p>
                        <p className="text-xs text-soil/80 bg-husk/50 p-2.5 rounded-xl border border-zinc-200/60 mt-1">
                          {trackedOrder.notes}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <Link href="/products" className="block">
                    <Button className="w-full rounded-2xl bg-canopy text-husk hover:bg-canopy/90 font-bold text-sm cursor-pointer">
                      Continue Shopping
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-husk/40 py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 shadow-sm border border-zinc-200/80 animate-pulse space-y-4">
            <div className="h-8 w-48 bg-zinc-200 rounded-xl" />
            <div className="h-12 w-full bg-zinc-100 rounded-2xl" />
          </div>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
