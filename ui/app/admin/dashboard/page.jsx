"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Banknote,
  ShoppingBag,
  Clock,
  Package,
  AlertCircle,
  Store,
  LayoutDashboard,
  FolderTree,
  Users,
  UserPlus,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Award,
  Mail,
  MapPin,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useProductStore } from "@/store/productStore";
import { useAdminOrderStore } from "@/store/adminOrderStore";
import { useVendorStore } from "@/store/vendorStore";
import { useCategoryStore } from "@/store/categoryStore";
import RevenueChart from "@/components/vendor/dashboard/RevenueChart";
import OrdersStatusDonut from "@/components/vendor/dashboard/OrdersStatusDonut";
import RecentOrders, { fmtPrice, formatDate } from "@/components/vendor/dashboard/RecentOrders";
import PageHeader from "@/components/common/PageHeader";

function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

const emptySubscribe = () => () => {};

function useMounted() {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

function buildLast7Days(orders) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push({
      key: dayKey(d),
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      date: d,
      revenue: 0,
      orders: 0,
    });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));

  (orders || []).forEach((order) => {
    if (!order.created_at) return;
    const created = new Date(order.created_at);
    const bucket = byKey.get(dayKey(created));
    if (!bucket) return;
    bucket.orders += 1;
    if (order.status !== "cancelled") {
      bucket.revenue += Number(order.total_amount ?? order.vendor_subtotal ?? 0);
    }
  });

  return days;
}

function buildTopVendors(orders) {
  const map = new Map();
  (orders || []).forEach((order) => {
    if (order.status === "cancelled") return;
    const seenInOrder = new Set();
    (order.items || []).forEach((item) => {
      const vName = item.vendor_name || "Marketplace Vendor";
      const prev = map.get(vName) || {
        name: vName,
        units: 0,
        orders: 0,
        revenue: 0,
      };
      prev.units += Number(item.quantity || 0);
      prev.revenue += Number(
        item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0)
      );
      if (!seenInOrder.has(vName)) {
        prev.orders += 1;
        seenInOrder.add(vName);
      }
      map.set(vName, prev);
    });
  });
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
}

const VENDOR_STATUS_BADGE = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/80",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  rejected: "bg-red-50 text-red-700 border-red-200/80",
};

export default function AdminDashboardPage() {
  const mounted = useMounted();
  const [vendorTab, setVendorTab] = useState("pending"); // 'pending' | 'all'
  const [updatingVendorId, setUpdatingVendorId] = useState(null);

  const {
    products,
    fetchProducts,
    isLoading: productsLoading,
    error: productsError,
  } = useProductStore();
  const {
    orders,
    stats,
    fetchOrders,
    isLoading: ordersLoading,
    error: ordersError,
  } = useAdminOrderStore();
  const {
    vendors,
    fetchVendors,
    updateVendorStatus,
    isLoading: vendorsLoading,
    error: vendorsError,
  } = useVendorStore();
  const { categories, fetchCategories } = useCategoryStore();

  useEffect(() => {
    fetchVendors("all", false);
    fetchOrders();
    fetchProducts(false);
    fetchCategories("all", "", false);
  }, [fetchVendors, fetchOrders, fetchProducts, fetchCategories]);

  const vendorStats = useMemo(() => {
    const list = vendors || [];
    const approved = list.filter((v) => v.status === "approved").length;
    const pending = list.filter((v) => v.status === "pending").length;
    const rejected = list.filter((v) => v.status === "rejected").length;
    return { total: list.length, approved, pending, rejected };
  }, [vendors]);

  const sortedVendors = useMemo(() => {
    const list = [...(vendors || [])].sort(
      (a, b) =>
        new Date(b.created_at || b.date_joined || 0) -
        new Date(a.created_at || a.date_joined || 0)
    );
    if (vendorTab === "pending") {
      return list.filter((v) => v.status === "pending").slice(0, 6);
    }
    return list.slice(0, 6);
  }, [vendors, vendorTab]);

  const productStats = useMemo(() => {
    const list = products || [];
    const published = list.filter(
      (p) => p.is_active !== false && (p.status ? p.status === "published" : true)
    ).length;
    return { total: list.length, published };
  }, [products]);

  const categoryStats = useMemo(() => {
    const list = categories || [];
    const active = list.filter((c) => c.is_active !== false).length;
    return { total: list.length, active };
  }, [categories]);

  const last7Days = useMemo(() => buildLast7Days(orders), [orders]);
  const topVendors = useMemo(() => buildTopVendors(orders), [orders]);
  const recentOrders = useMemo(() => (orders || []).slice(0, 5), [orders]);

  const handleQuickVendorAction = async (vendorId, nextStatus) => {
    setUpdatingVendorId(vendorId);
    await updateVendorStatus(vendorId, nextStatus);
    setUpdatingVendorId(null);
  };

  const isLoading =
    mounted &&
    (productsLoading || ordersLoading || vendorsLoading) &&
    (products || []).length === 0 &&
    (orders || []).length === 0 &&
    (vendors || []).length === 0;

  const kpis = [
    {
      title: "Marketplace GMV",
      value: fmtPrice(stats.total_revenue || 0),
      description: "Total sales across all vendors",
      icon: Banknote,
      iconBg: "bg-emerald-600 text-white",
      valueClass: "text-emerald-600 text-2xl sm:text-[26px]",
    },
    {
      title: "Total Vendors",
      value: String(vendorStats.total),
      description: `${vendorStats.approved} approved • ${vendorStats.rejected} rejected`,
      icon: Users,
      iconBg: "bg-zinc-800 text-white",
      valueClass: "text-zinc-900",
    },
    {
      title: "New Joining Requests",
      value: String(vendorStats.pending),
      description: "Pending vendor approvals",
      icon: UserPlus,
      iconBg: "bg-amber-500 text-white",
      valueClass: "text-amber-600",
    },
    {
      title: "Total Orders",
      value: String(stats.total_orders || 0),
      description: `${stats.delivered || 0} delivered • ${stats.pending || 0} pending`,
      icon: ShoppingBag,
      iconBg: "bg-indigo-600 text-white",
      valueClass: "text-indigo-700",
    },
    {
      title: "Catalog & Taxonomy",
      value: String(productStats.total),
      description: `${productStats.published} live • ${categoryStats.active} categories`,
      icon: Package,
      iconBg: "bg-teal-600 text-white",
      valueClass: "text-zinc-900",
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 bg-white rounded-3xl" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 bg-white rounded-3xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-72 bg-white rounded-3xl" />
          <div className="h-72 bg-white rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <PageHeader
        icon={LayoutDashboard}
        title="Platform Overview"
        description="Monitor new vendor signups, marketplace GMV, order fulfillment, and catalog growth."
        actions={
          <>
            <Link href="/admin/orders">
              <Button
                type="button"
                variant="outline"
                className="h-10 px-4 rounded-xl border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 text-xs font-semibold gap-1.5 shadow-xs cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Orders</span>
              </Button>
            </Link>
            <Link href="/admin/vendors">
              <Button
                type="button"
                className="h-10 px-4 rounded-xl bg-canopy text-white text-xs font-semibold gap-1.5 shadow-sm shadow-emerald-600/20 cursor-pointer transition-all hover:scale-[1.01]"
              >
                <Store className="h-4 w-4" />
                <span>Manage Vendors</span>
              </Button>
            </Link>
          </>
        }
      />

      {(productsError || ordersError || vendorsError) && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2.5 shadow-xs">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
          <span>
            {vendorsError || ordersError || productsError}. Showing whatever data could be loaded — please refresh the page to retry.
          </span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Card
              key={idx}
              className={`p-4 sm:p-5 rounded-3xl bg-white border border-zinc-200/80 shadow-xs transition-all hover:shadow-sm ${
                idx === kpis.length - 1 ? "col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider truncate">
                    {kpi.title}
                  </p>
                  <p
                    className={`text-2xl sm:text-3xl font-display font-extrabold mt-1 tracking-tight truncate ${
                      kpi.valueClass || "text-zinc-900"
                    }`}
                  >
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 font-medium">
                    {kpi.description}
                  </p>
                </div>
                <div
                  className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl shadow-xs shrink-0 ${kpi.iconBg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Vendor Onboarding & Top Vendors Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* New Joining / Vendor List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 sm:px-6 py-4 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-emerald-600" />
                Vendor Onboarding & Directory
                {vendorStats.pending > 0 && (
                  <span className="rounded-full bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 text-[10px] font-bold">
                    {vendorStats.pending} new
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
                Review newly joined vendors and approve or reject applications
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl bg-zinc-100 p-1 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setVendorTab("pending")}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    vendorTab === "pending"
                      ? "bg-white text-zinc-900 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  Pending ({vendorStats.pending})
                </button>
                <button
                  type="button"
                  onClick={() => setVendorTab("all")}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    vendorTab === "all"
                      ? "bg-white text-zinc-900 shadow-2xs"
                      : "text-zinc-500 hover:text-zinc-800"
                  }`}
                >
                  Recent All ({vendorStats.total})
                </button>
              </div>
              <Link
                href="/admin/vendors"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 shrink-0 ml-1"
              >
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {sortedVendors.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-12 px-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
              <p className="text-xs font-semibold text-zinc-700">
                {vendorTab === "pending"
                  ? "No pending vendor applications"
                  : "No vendors registered yet"}
              </p>
              <p className="text-[11px] text-zinc-400 max-w-xs">
                {vendorTab === "pending"
                  ? "All new vendor join requests have been reviewed."
                  : "New vendor registrations will appear here as soon as sellers sign up."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 flex-1">
              {sortedVendors.map((v) => {
                const initials =
                  ((v.first_name?.[0] || "") + (v.last_name?.[0] || "")).toUpperCase() ||
                  (v.company_name?.[0] || "V").toUpperCase();
                const ownerName =
                  [v.first_name, v.last_name].filter(Boolean).join(" ") || "Vendor Owner";
                const badge =
                  VENDOR_STATUS_BADGE[v.status] || VENDOR_STATUS_BADGE.pending;
                const isBusy = updatingVendorId === v.id;

                return (
                  <li
                    key={v.id}
                    className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-700 text-xs font-extrabold shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-bold text-zinc-900 truncate max-w-[200px]">
                            {v.company_name || ownerName}
                          </p>
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${badge}`}
                          >
                            {v.status || "pending"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5 flex-wrap">
                          <span className="truncate">{ownerName}</span>
                          {v.email && (
                            <>
                              <span className="text-zinc-300">•</span>
                              <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                                <Mail className="h-3 w-3 text-zinc-400 shrink-0" />
                                {v.email}
                              </span>
                            </>
                          )}
                          {v.city && (
                            <>
                              <span className="text-zinc-300">•</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-zinc-400 shrink-0" />
                                {v.city}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {(v.created_at || v.date_joined) && (
                        <span className="text-[11px] text-zinc-400 font-medium mr-1">
                          Joined {formatDate(v.created_at || v.date_joined)}
                        </span>
                      )}
                      {v.status === "pending" ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleQuickVendorAction(v.id, "approved")}
                            className="h-8 px-3 rounded-xl bg-canopy text-white text-[11px] font-semibold gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleQuickVendorAction(v.id, "rejected")}
                            className="h-8 px-3 rounded-xl border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold gap-1 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </Button>
                        </>
                      ) : (
                        <Link href="/admin/vendors">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-8 px-3 rounded-xl border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-[11px] font-semibold cursor-pointer"
                          >
                            Details
                          </Button>
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Top Performing Vendors */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-5 sm:px-6 py-4 border-b border-zinc-100">
            <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-600" />
              Top Performing Vendors
            </h2>
            <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
              Ranked by marketplace sales revenue
            </p>
          </div>

          {topVendors.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-10 px-4">
              <Store className="h-7 w-7 text-zinc-300" />
              <p className="text-xs font-semibold text-zinc-500">No vendor sales yet</p>
              <p className="text-[11px] text-zinc-400 max-w-xs">
                Vendor rankings will appear here once marketplace orders are placed.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 flex-1">
              {topVendors.map((v, idx) => (
                <li
                  key={v.name}
                  className="px-5 sm:px-6 py-3 flex items-center justify-between gap-3 hover:bg-zinc-50/70 transition-colors"
                >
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
                      <p className="text-xs font-bold text-zinc-800 truncate max-w-[160px]">
                        {v.name}
                      </p>
                      <p className="text-[10px] text-zinc-400 font-medium">
                        {v.orders} order{v.orders === 1 ? "" : "s"} • {v.units} units
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-zinc-900 font-mono shrink-0">
                    {fmtPrice(v.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="px-5 sm:px-6 py-3 border-t border-zinc-100 bg-zinc-50/60 flex items-center justify-between text-[11px]">
            <span className="text-zinc-500 font-medium">
              {vendorStats.approved} active store{vendorStats.approved === 1 ? "" : "s"}
            </span>
            <Link
              href="/admin/vendors"
              className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:text-emerald-800"
            >
              All vendors <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueChart
            data={last7Days}
            subtitle="Gross marketplace sales across all vendors (cancelled excluded)"
            emptyDescription="Once customers place orders in the marketplace, daily revenue will appear here."
          />
        </div>
        <OrdersStatusDonut
          stats={stats}
          subtitle="Global fulfillment breakdown"
        />
      </div>

      {/* Recent Marketplace Orders + Quick Platform Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RecentOrders
            orders={recentOrders}
            ordersHref="/admin/orders"
            subtitle="Latest orders placed across all vendor stores"
            emptyDescription="New marketplace orders will show up here as soon as customers check out."
            useTotalAmount={true}
          />
        </div>

        <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-zinc-900 tracking-tight flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-600" />
              Platform Controls
            </h2>
            <p className="text-[11px] text-zinc-400 font-medium mt-0.5">
              Quick access to marketplace governance
            </p>

            <div className="mt-4 space-y-2.5">
              <Link
                href="/admin/vendors"
                className="flex items-center justify-between p-3 rounded-2xl border border-zinc-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900">Vendor Approvals</p>
                    <p className="text-[11px] text-zinc-400">
                      {vendorStats.pending} awaiting review
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-400" />
              </Link>

              <Link
                href="/admin/categories"
                className="flex items-center justify-between p-3 rounded-2xl border border-zinc-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                    <FolderTree className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900">Catalog Categories</p>
                    <p className="text-[11px] text-zinc-400">
                      {categoryStats.active} active of {categoryStats.total}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-400" />
              </Link>

              <Link
                href="/admin/products"
                className="flex items-center justify-between p-3 rounded-2xl border border-zinc-200/80 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-700">
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900">All Marketplace Products</p>
                    <p className="text-[11px] text-zinc-400">
                      {productStats.published} live of {productStats.total}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
