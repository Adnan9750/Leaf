"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/common/Navbar";

export default function NavbarWrapper() {
    const pathname = usePathname();

    // Hide the public navbar on /admin and /vendor routes (both have their own navbar)
    if (pathname.startsWith("/admin") || pathname.startsWith("/vendor")) {
        return null;
    }

    return <Navbar />;
}