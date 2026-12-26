"use client";

import React from "react";
import { RotateCw, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";

export default function VendorHeader({ isLoading, onRefresh }) {
  return (
    <PageHeader
      icon={Store}
      title="Vendors"
      description="Review and manage vendor account registrations."
      actions={
        <Button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-10 px-4 rounded-xl bg-canopy text-white text-xs font-semibold gap-1.5 shadow-sm shadow-emerald-600/20 cursor-pointer transition-all hover:scale-[1.01]"
        >
          <RotateCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </Button>
      }
    />
  );
}
