"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import VendorSidebar from "@/components/vendor/VendorSidebar";
import VendorNavbar from "@/components/vendor/VendorNavbar";
import { useAuthStore } from "@/store/authStore";
import { isSuperAdmin } from "@/lib/roles";

const emptySubscribe = () => () => {};

function useMounted() {
    return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

export default function VendorLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const mounted = useMounted();
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    useEffect(() => {
        if (!mounted) return;
        if (!isAuthenticated || !user) {
            router.replace("/login");
        } else if (isSuperAdmin(user)) {
            router.replace("/admin/dashboard");
        }
    }, [mounted, isAuthenticated, user, router]);

    const isAllowed = mounted && isAuthenticated && user && !isSuperAdmin(user);

    if (!isAllowed) {
        return (
            <div className="min-h-screen bg-[#ECEEF0] flex items-center justify-center">
                <p className="text-xs font-semibold text-zinc-400">Loading vendor portal...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#ECEEF0] text-zinc-900 p-3 sm:p-5 lg:p-4 flex flex-col md:flex-row gap-4 sm:gap-5 lg:gap-6 selection:bg-emerald-500/20 selection:text-emerald-950 font-sans">
            {/* Floating Left Sidebar */}
            <VendorSidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Right Main Content Area */}
            <div className="flex-1 flex flex-col gap-4 sm:gap-5 min-w-0">
                {/* Top Floating Navbar */}
                <VendorNavbar onMenuClick={() => setSidebarOpen(true)} />

                {/* Page Content View */}
                <main className="flex-1 min-w-0 ">
                    {children}
                </main>
            </div>
        </div>
    );
}
