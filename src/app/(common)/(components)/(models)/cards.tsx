"use client";

import React from "react";
import { Card, CardContent } from "@/app/(common)/(components)/(models)/card";
import { type LucideIcon, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";

interface StatCardProps {
  icon?: any;
  value?: string | number;
  label?: string;
  color?: string;
  bgColor?: string;
  iconBg?: string; // ✅ ADD
  iconColor?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  description?: string;
  redirectTo?: string;
  onClick?: () => void;
}

/** Overview card with icon, value, label and an optional trend. Opens `redirectTo` or calls `onClick`. */
export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  value,
  label,
  color,
  bgColor,
  iconBg,
  iconColor,
  trend,
  trendValue,
  description,
  redirectTo,
  onClick,
}) => {
  const router = useRouter();

  return (
    <>
      <Card
        onClick={() => {
          if (onClick) onClick();
          else if (redirectTo) router.push(redirectTo);
        }}
        className={`
    border border-border/60 
    ${bgColor}
    hover:shadow-lg 
    transition-all duration-300 
    hover:-translate-y-1 
    cursor-pointer 
    group relative overflow-hidden
  `}
      >
        {/* subtle overlay like header feel */}
        <div
          className="
    absolute inset-0 
    bg-gradient-to-br from-white/10 to-transparent 
    dark:from-white/5 
    opacity-0 group-hover:opacity-100 
    transition-opacity duration-300
  "
        />

        <CardContent className="p-6 relative">
          {/* TOP */}
          <div className="max-xl:flex-wrap max-xl:gap-2 flex items-start justify-between mb-4">
            {/* ICON (same logic as header) */}
            <div
              className={`
          w-10 h-10 rounded-lg flex items-center justify-center
          ${iconBg}
          transition-transform duration-300 group-hover:scale-110
        `}
            >
              <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>

            {/* TREND */}
            {trend && trendValue !== undefined && (
              <div
                className={`
            flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
            ${trend === "up"
                    ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                    : trend === "down"
                      ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                      : "bg-gray-100 dark:bg-gray-800 text-main"
                  }
          `}
              >
                <TrendingUp
                  className={`h-3 w-3 ${trend === "down" ? "rotate-180" : ""}`}
                />
                {trendValue}
              </div>
            )}
          </div>

          {/* CONTENT */}
          <div className="space-y-1">
            <h3 className="text-2xl font-bold text-main">{typeof value === "number" ? value.toLocaleString() : (!isNaN(Number(value)) && value !== "" && value !== undefined && value !== null ? Number(value).toLocaleString() : value)}</h3>

            <p className="text-sm font-medium text-sub">{label}</p>

            {description && (
              <p className="text-xs text-main">{description}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
};

/**
 * Compact KPI card: title, big value, one sub line, icon and optional progress bar.
 *
 * Markup and classes are copied 1:1 from the Dashboard KPI cards
 * (dashboard/Components/DahboardKPICards.tsx — gradient card, coloured icon
 * box, big value, detail rows, progress bar) so both pages look identical.
 * The Dashboard renders its cards inline, so this only parameterises that
 * same markup; it introduces no new visual style.
 * Tailwind classes are listed in full per tone so the JIT compiler keeps them.
 */
export type KpiTone = "emerald" | "blue" | "purple" | "red" | "orange" | "teal" | "slate";

const TONES: Record<KpiTone, { card: string; icon: string; accent: string; track: string; bar: string }> = {
  emerald: {
    card: "from-emerald-500/20 to-emerald-500/10 dark:from-emerald-900/40 dark:to-emerald-800/30",
    icon: "bg-emerald-600",
    accent: "text-emerald-600 dark:text-emerald-400",
    track: "bg-emerald-500/10 dark:bg-emerald-900/20",
    bar: "bg-emerald-500 dark:bg-emerald-400",
  },
  blue: {
    card: "from-blue-500/20 to-cyan-500/10 dark:from-blue-900/40 dark:to-cyan-900/30",
    icon: "bg-blue-600/90",
    accent: "text-blue-600 dark:text-blue-400",
    track: "bg-blue-500/10 dark:bg-blue-900/20",
    bar: "bg-blue-500 dark:bg-blue-400",
  },
  purple: {
    card: "from-purple-500/20 to-violet-500/10 dark:from-purple-900/40 dark:to-violet-900/30",
    icon: "bg-purple-600/90",
    accent: "text-purple-600 dark:text-purple-400",
    track: "bg-purple-500/10 dark:bg-purple-900/20",
    bar: "bg-purple-500 dark:bg-purple-400",
  },
  red: {
    card: "from-red-500/20 to-rose-500/10 dark:from-red-900/40 dark:to-rose-900/30",
    icon: "bg-red-600/90",
    accent: "text-red-600 dark:text-red-400",
    track: "bg-red-500/10 dark:bg-red-900/20",
    bar: "bg-red-500 dark:bg-red-400",
  },
  orange: {
    card: "from-orange-500/10 to-orange-500/5 dark:from-orange-900/30 dark:to-orange-800/20",
    icon: "bg-orange-500/90",
    accent: "text-orange-600 dark:text-orange-400",
    track: "bg-orange-500/10 dark:bg-orange-900/20",
    bar: "bg-orange-500 dark:bg-orange-400",
  },
  teal: {
    card: "from-teal-500/10 to-teal-500/5 dark:from-teal-900/30 dark:to-teal-800/20",
    icon: "bg-teal-500/90",
    accent: "text-teal-600 dark:text-teal-400",
    track: "bg-teal-500/10 dark:bg-teal-900/20",
    bar: "bg-teal-500 dark:bg-teal-400",
  },
  slate: {
    card: "from-slate-500/10 to-slate-500/5 dark:from-slate-900/30 dark:to-slate-800/20",
    icon: "bg-slate-600/90",
    accent: "text-slate-700 dark:text-slate-300",
    track: "bg-slate-500/10 dark:bg-slate-900/20",
    bar: "bg-slate-500 dark:bg-slate-400",
  },
};

export interface KpiDetail {
  label: string;
  value: string;
  highlight?: boolean;
}

/**
 * Compact stat card — same markup as the Dashboard's second-row cards
 * (dashboard/Components/AssetStatusCards.tsx): label, big value, one sub line,
 * coloured icon box on the right, optional thin progress bar.
 */
interface BudgetStatCardProps {
  title: string;
  value: string;
  sub?: React.ReactNode;
  icon: LucideIcon;
  tone: KpiTone;
  progress?: number | null;
  onClick?: () => void;
}

export function BudgetStatCard({ title, value, sub, icon: Icon, tone, progress, onClick }: BudgetStatCardProps) {
  const t = TONES[tone];
  const width = progress === null || progress === undefined ? null : Math.max(0, Math.min(100, Number(progress)));
  return (
    <Card
      className={`relative overflow-hidden bg-gradient-to-br ${t.card} border border-border/60 shadow-sm hover:shadow-md transition-shadow duration-200 ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="max-xl:flex-wrap flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className={`text-xs font-medium mb-1 ${t.accent}`}>{title}</p>
            <p className="text-xl font-bold text-foreground mb-0.5 truncate" title={value}>{value}</p>
            {sub ? <p className="text-xs text-main truncate">{sub}</p> : null}
          </div>
          <div className={`w-10 h-10 ${t.icon} rounded-lg flex items-center justify-center shrink-0`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
        {width !== null && (
          <div className={`w-full ${t.track} rounded-full h-1.5 mt-2 overflow-hidden`}>
            <div className={`${t.bar} h-1.5 rounded-full transition-all duration-700 ease-out`} style={{ width: `${width}%` }} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export interface SummaryCard {
  label: string;
  /** Already-formatted value. */
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tone?: string;
}

/** Row of small count / total cards shown above a table. */
export function SummaryCards({ cards }: { cards: SummaryCard[] }) {
  return (
    <div className="max-sm:grid-cols-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Card key={c.label}>
            <CardContent className="p-4 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs text-main truncate">{c.label}</p>
                <p className="text-lg font-semibold truncate">{c.value}</p>
              </div>
              <Icon className={`h-5 w-5 shrink-0 ${c.tone ?? "text-blue-600 dark:text-blue-400"}`} />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
