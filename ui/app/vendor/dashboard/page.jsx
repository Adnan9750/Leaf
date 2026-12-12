"use client";

import React, { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Banknote,
  ShoppingBag,
  Clock,
  Package,
  AlertCircle,
  Plus,
  Store,
  Truck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { useProductStore } from "@/store/productStore";
import { useAdminOrderStore } from "@/store/adminOrderStore";
import RevenueChart from "@/components/vendor/dashboard/RevenueChart";
import OrdersStatusDonut from "@/components/vendor/dashboard/OrdersStatusDonut";
import RecentOrders, { fmtPrice } from "@/components/vendor/dashboard/RecentOrders";
import LowStockList from "@/components/vendor/dashboard/LowStockList";
import TopProducts from "@/components/vendor/dashboard/TopProducts";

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
      bucket.revenue += Number(order.vendor_subtotal ?? order.total_amount ?? 0);
    }
  });

  return days;
}

function buildTopProducts(orders) {
  const map = new Map();
  (orders || []).forEach((order) => {
    if (order.status === "cancelled") return;
    (order.items || []).forEach((item) => {
      const name = item.product_name || "Product";
      const key = item.product_id ?? name;
      const prev = map.get(key) || { productId: item.product_id, name, quantity: 0, revenue: 0 };
      prev.quantity += Number(item.quantity || 0);
      prev.revenue += Number(item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0));
      map.set(key, prev);
    });
  });
  return [...map.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
}

export default function VendorDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const mounted = useMounted();

  const { products, fetchProducts, isLoading: productsLoading, error: productsError } = useProductStore();
  const {
    orders,
    stats,
    fetchOrders,
    isLoading: ordersLoading,
    error: ordersError,
  } = useAdminOrderStore();

  useEffect(() => {
    fetchProducts(false);
    fetchOrders();
  }, [fetchProducts, fetchOrders]);

  const productStats = useMemo(() => {
    const list = products || [];
    const published = list.filter(
      (p) => p.is_active !== false && (p.status ? p.status === "published" : true)
    ).length;
    const lowStock = list.filter(
      (p) =>
        p.is_low_stock ||
        p.is_out_of_stock ||
        (p.stock != null && Number(p.stock) <= (p.low_stock_threshold ?? 5))
    ).length;
    return { total: list.length, published, lowStock };
  }, [products]);

  const last7Days = useMemo(() => buildLast7Days(orders), [orders]);
  const topProducts = useMemo(() => buildTopProducts(orders), [orders]);
  const recentOrders = useMemo(() => (orders || []).slice(0, 5), [orders]);

  const isLoading = mounted && (productsLoading || ordersLoading) && (products || []).length === 0 && (orders || []).length === 0;

  const kpis = [
    {
      title: "Store Revenue",
      value: fmtPrice(stats.total_revenue || 0),
      description: "From your products (excl. cancelled)",
      icon: Banknote,
      iconBg: "bg-emerald-600 text-white",
      valueClass: "text-emerald-600 text-2xl sm:text-[26px]",
    },
    {
      title: "Total Orders",
      value: String(stats.total_orders || 0),
      description: "Orders containing your products",
      icon: ShoppingBag,
      iconBg: "bg-zinc-800 text-white",
      valueClass: "text-zinc-900",
    },
    {
      title: "Pending Orders",
      value: String(stats.pending || 0),
      description: "Awaiting your confirmation",
      icon: Clock,
      iconBg: "bg-amber-500 text-white",
      valueClass: "text-amber-700",
    },
    {
      title: "In Transit",
      value: String(stats.shipped || 0),
      description: "Shipped to customers",
      icon: Truck,
      iconBg: "bg-indigo-600 text-white",
      valueClass: "text-indigo-700",
    },
    {
      title: "Low / Out of Stock",
      value: String(productStats.lowStock),
      description: `${productStats.published} of ${productStats.total} products live`,
      icon: AlertCircle,
      iconBg: "bg-rose-500 text-white",
      valueClass: "text-rose-600",
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-white rounded-3xl" />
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
      {/* Header Banner */}
      {/* <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 sm:p-7 rounded-3xl border border-zinc-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
            <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-3 py-0.5 text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs">
              <Store className="h-3.5 w-3.5" />
              {user?.company_name || "Vendor Store"}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 tracking-tight">
            Vendor Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl mt-1">
            Overview of your store only — your products, your orders and your revenue.
            Superadmin sees the overall marketplace view from their own dashboard.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/vendor/orders">
            <Button
              variant="outline"
              className="h-11 px-4 rounded-2xl border-zinc-200 text-xs font-bold gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>View Orders</span>
            </Button>
          </Link>
          <Link href="/vendor/products">
            <Button className="h-11 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer">
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Add Product</span>
            </Button>
          </Link>
        </div>
      </div>

      {(productsError || ordersError) && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2.5 shadow-xs">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
          <span>
            {ordersError || productsError}. Showing whatever data could be loaded — please refresh the page to retry.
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
                  <p className={`text-2xl sm:text-3xl font-display font-extrabold mt-1 tracking-tight truncate ${kpi.valueClass || "text-zinc-900"}`}>
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1 font-medium">{kpi.description}</p>
                </div>
                <div className={`flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl shadow-xs shrink-0 ${kpi.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueChart data={last7Days} />
        </div>
        <OrdersStatusDonut stats={stats} />
      </div>

      {/* Recent Orders + Side Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RecentOrders orders={recentOrders} />
        </div>
        <div className="flex flex-col gap-4">
          <LowStockList products={products || []} />
          <TopProducts products={topProducts} />
        </div>
      </div>

      {/* Quick Inventory Note */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-xs p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shrink-0">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-900">
              {productStats.total} product{productStats.total === 1 ? "" : "s"} in your catalog
            </p>
            <p className="text-[11px] text-zinc-400 font-medium">
              {productStats.published} live in store • {productStats.total - productStats.published} draft, archived or blocked
            </p>
          </div>
        </div>
        <Link href="/vendor/products">
          <Button className="h-10 px-4 rounded-xl bg-zinc-900 hover:bg-emerald-600 text-white text-xs font-bold gap-1.5 cursor-pointer">
            <span>Manage Products</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
