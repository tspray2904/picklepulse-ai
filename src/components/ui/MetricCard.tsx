"use client";

import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number; // e.g. 14.2 or -3.5
  changePeriod?: string; // e.g. "vs last week"
  icon: React.ElementType;
  iconColor?: string;
  badge?: string;
}

export function MetricCard({
  title,
  value,
  change,
  changePeriod = "so với tháng trước",
  icon: Icon,
  iconColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  badge,
}: MetricCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;
  const isNeutral = change !== undefined && change === 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/70 p-5 shadow-lg backdrop-blur-sm transition-all hover:border-zinc-700/80 hover:shadow-xl">
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
          {title}
        </span>
        <div
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl border",
            iconColor
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-black tracking-tight text-white">{value}</span>
        {badge && (
          <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300">
            {badge}
          </span>
        )}
      </div>

      {change !== undefined && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs">
          <span
            className={cn(
              "flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-bold text-[11px]",
              isPositive
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                : isNegative
                ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                : "bg-zinc-800 text-zinc-400 border border-zinc-700"
            )}
          >
            {isPositive && <TrendingUp className="h-3 w-3" />}
            {isNegative && <TrendingDown className="h-3 w-3" />}
            {isNeutral && <Minus className="h-3 w-3" />}
            <span>
              {isPositive ? `+${change}%` : `${change}%`}
            </span>
          </span>
          <span className="text-[11px] text-zinc-500">{changePeriod}</span>
        </div>
      )}
    </div>
  );
}
