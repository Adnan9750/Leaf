"use client";

import React from "react";

export default function PageHeader({ icon: Icon, title, description, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          {Icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
              <Icon className="h-4 w-4" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight font-display">
            {title}
          </h1>
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-zinc-500">{description}</p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
