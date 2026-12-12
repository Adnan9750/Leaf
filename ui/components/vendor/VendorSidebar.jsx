"use client";

import React from "react";
import Link from "next/link";
import {
    LayoutGrid,
    Package,
    ShoppingBag,
    Leaf,
    X,
    Store,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

const mainMenuItems = [
    {
        name: "Dashboard",
        href: "/vendor/dashboard",
        icon: LayoutGrid,
        match: ["/vendor", "/vendor/dashboard"],
    },
    {
        name: "Products",
        href: "/vendor/products",
        icon: Package,
        match: ["/vendor/products"],
    },
    {
        name: "Orders",
        href: "/vendor/orders",
        icon: ShoppingBag,
        match: ["/vendor/orders"],
    },
];

export default function VendorSidebar({ isOpen, onClose }) {
    const currentPath = usePathname();
    const user = useAuthStore((state) => state.user);

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
                />
            )}

            {/* Sidebar Floating Card */}
            <aside
                className={`fixed md:sticky top-3 sm:top-5 lg:top-4 z-40 flex h-[calc(100vh-24px)] sm:h-[calc(100vh-40px)] lg:h-[calc(100vh-48px)] w-64 shrink-0 flex-col justify-between rounded-[28px] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.03)] border border-black/[0.04] transition-transform duration-300 select-none overflow-y-auto ${isOpen
                    ? "translate-x-0 left-3"
                    : "-translate-x-full md:translate-x-0 left-0"
                    }`}
            >
                <div className="space-y-6">
                    {/* Brand Header */}
                    <div className="flex items-center justify-between px-1">
                        <Link
                            href="/vendor/dashboard"
                            className="flex items-center gap-2.5 group"
                        >
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#10B981] text-white shadow-sm transition-transform group-hover:scale-105">
                                <Leaf className="h-5 w-5" />
                            </div>
                            <span className="font-display text-xl font-extrabold text-zinc-900 tracking-tight">
                                LeafLens
                            </span>
                        </Link>

                        {onClose && (
                            <button
                                onClick={onClose}
                                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 md:hidden cursor-pointer"
                                aria-label="Close menu"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        )}
                    </div>

                    {/* MENU Section */}
                    <div>
                        <p className="px-3 text-[11px] font-bold tracking-wider text-zinc-400 uppercase mb-2">
                            Menu
                        </p>
                        <ul className="space-y-1">
                            {mainMenuItems.map((item) => {
                                const Icon = item.icon;
                                const isActive =
                                    item.match?.includes(currentPath) ||
                                    currentPath === item.href;

                                return (
                                    <li key={item.name} className="relative">
                                        {/* Active Left Indicator Bar */}
                                        {isActive && (
                                            <span className="absolute -left-5 top-1/2 -translate-y-1/2 h-6 w-1.5 rounded-r-full bg-[#10B981]" />
                                        )}

                                        <Link
                                            href={item.href}
                                            onClick={() => onClose?.()}
                                            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs transition-all duration-150 ${isActive
                                                ? "font-bold text-zinc-900 bg-zinc-50/80"
                                                : "font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50/60"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Icon
                                                    className={`h-4 w-4 shrink-0 transition-colors ${isActive
                                                        ? "text-[#10B981]"
                                                        : "text-zinc-400 group-hover:text-zinc-700"
                                                        }`}
                                                />
                                                <span>{item.name}</span>
                                            </div>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                {/* Vendor Store Card */}
                <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#062c19] via-[#08331d] to-[#041a0f] p-4 text-white shadow-md relative overflow-hidden">
                    <div className="absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-emerald-500/15 blur-xl pointer-events-none" />
                    <div className="relative z-10 space-y-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 backdrop-blur-md text-emerald-400">
                            <Store className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-white leading-snug truncate">
                                {user?.company_name || "Vendor Store"}
                            </p>
                            <p className="text-[10px] text-zinc-300/80 mt-0.5 truncate">
                                {user?.email}
                            </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            Vendor Portal
                        </span>
                    </div>
                </div>
            </aside>
        </>
    );
}
