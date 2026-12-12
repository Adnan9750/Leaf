"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import {
    Menu,
    LogOut,
    ChevronDown,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function VendorNavbar({ onMenuClick }) {
    const router = useRouter();
    const { user, logout } = useAuthStore();
    const [isLoggingOut, setIsLoggingOut] = React.useState(false);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await logout();
        } finally {
            router.replace("/login");
        }
    };

    const initials = user?.company_name
        ? user.company_name.substring(0, 2).toUpperCase()
        : user?.first_name
            ? (user.first_name[0] + (user.last_name?.[0] || "")).toUpperCase()
            : user?.email
                ? user.email.substring(0, 2).toUpperCase()
                : "VN";

    const displayName = user?.company_name
        ? user.company_name
        : user?.first_name
            ? `${user.first_name} ${user.last_name || ""}`.trim()
            : "Vendor";

    const displayEmail = user?.email;

    return (
        <header className="flex items-center justify-between gap-4 select-none sticky top-0 z-50 w-full bg-white shadow-md rounded-xl py-2 px-4">
            {/* Left side: Mobile Menu Button */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
                {onMenuClick && (
                    <button
                        onClick={onMenuClick}
                        className="rounded-2xl bg-white p-2.5 text-zinc-500 hover:text-zinc-900 border border-black/[0.04] shadow-[0_4px_24px_rgba(0,0,0,0.02)] md:hidden cursor-pointer"
                        aria-label="Open sidebar"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                )}

                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[11px] font-bold uppercase tracking-wider">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Vendor Portal
                </span>
            </div>

            {/* Right side: Profile Card */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-2.5 rounded-2xl bg-white border border-black/[0.04] shadow-[0_4px_24px_rgba(0,0,0,0.02)] p-1.5 pr-3 hover:bg-zinc-50 transition-colors outline-none cursor-pointer">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-white overflow-hidden shadow-xs">
                                {initials}
                            </div>

                            <div className="hidden sm:flex flex-col text-left">
                                <span className="text-xs font-bold text-zinc-900 leading-tight">
                                    {displayName}
                                </span>
                                <span className="text-[10px] text-zinc-400 leading-tight mt-0.5">
                                    {displayEmail}
                                </span>
                            </div>

                            <ChevronDown className="h-3 w-3 text-zinc-400 ml-0.5 hidden sm:block" />
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        className="w-56 p-1.5 rounded-xl bg-white shadow-lg text-zinc-800 border-none ring-1 ring-zinc-200"
                    >
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                onClick={handleLogout}
                                className="cursor-pointer gap-2 rounded-xl py-2 px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                                <LogOut className="h-4 w-4 text-red-600" />
                                <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
