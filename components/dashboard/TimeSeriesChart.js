"use client";

import { memo, useId, useMemo, useState } from "react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { FiAlertTriangle, FiArrowDownRight, FiArrowUpRight, FiRefreshCw } from "react-icons/fi";
import { useSeries } from "@/hook/useSeries";

/* -------------------------------------------------------------------------- */
/*  Formatters (created once, shared by every chart)                           */
/* -------------------------------------------------------------------------- */

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const inrExact = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});
const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });
const plain = new Intl.NumberFormat("en-IN");

export const formatINR = (value) => inr.format(value || 0);
export const formatNumber = (value) => plain.format(value || 0);
export const formatPercent = (value) => `${Math.round((value || 0) * 10) / 10}%`;

const FORMATS = {
    currency: { total: (v) => inr.format(v), exact: (v) => inrExact.format(v), axis: (v) => (v === 0 ? "0" : `₹${compact.format(v)}`) },
    number: { total: (v) => plain.format(v), exact: (v) => plain.format(v), axis: (v) => compact.format(v) },
};

const RANGES = [
    { id: "7d", label: "7D", hint: "Last 7 days" },
    { id: "30d", label: "30D", hint: "Last 30 days" },
    { id: "6m", label: "6M", hint: "Last 6 months" },
    { id: "12m", label: "12M", hint: "Last 12 months" },
];

/* -------------------------------------------------------------------------- */
/*  Small parts                                                                */
/* -------------------------------------------------------------------------- */

function ChartTooltip({ active, payload, color, label, format, sub }) {
    if (!active || !payload?.length) return null;
    const point = payload[0].payload;

    return (
        <div className="rounded-xl border border-white/10 bg-[#111] px-4 py-3 shadow-2xl">
            <p className="mb-2 text-xs text-gray-400">{point.fullLabel}</p>

            <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-sm text-gray-300">{label}</span>
                <span className="ml-auto pl-4 font-bold tabular-nums" style={{ color }}>
                    {FORMATS[format].exact(payload[0].value)}
                </span>
            </div>

            {sub && <p className="mt-1.5 text-xs text-gray-500">{sub(point)}</p>}
        </div>
    );
}

// `invert`: for refunds, going UP is the bad direction
function Delta({ value, invert }) {
    if (value == null) return <span className="text-xs text-gray-500">No previous data</span>;

    const up = value >= 0;
    const good = invert ? !up : up;
    const Icon = up ? FiArrowUpRight : FiArrowDownRight;

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${good ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"
                }`}
        >
            <Icon size={13} />
            {Math.abs(value)}%
        </span>
    );
}

function Metric({ label, value }) {
    return (
        <div>
            <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
            <p className="mt-0.5 text-sm font-semibold text-white tabular-nums">{value}</p>
        </div>
    );
}

function Skeleton() {
    return (
        <div className="rounded-2xl border border-white/5 bg-[#1a1a1a] p-6" aria-busy="true">
            <div className="h-5 w-40 animate-pulse rounded bg-white/5" />
            <div className="mt-4 h-9 w-56 animate-pulse rounded bg-white/5" />
            <div className="mt-6 h-[300px] animate-pulse rounded-xl bg-white/5" />
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  The drawn chart is memoized: header / refresh state never redraws it       */
/* -------------------------------------------------------------------------- */

const Plot = memo(function Plot({ points, unit, dataKey, color, variant, format, tooltipLabel, tooltipSub }) {
    const gradientId = `g-${useId().replace(/:/g, "")}`; // unique per chart: no gradient-id clashes

    // Thin out x labels so 30 daily points don't overlap
    const interval = unit === "day" && points.length > 10 ? Math.ceil(points.length / 7) - 1 : 0;

    const shared = (
        <>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
                dataKey="label"
                stroke="#6b7280"
                tickLine={false}
                axisLine={false}
                interval={interval}
                tick={{ fontSize: 12 }}
                tickMargin={8}
            />
            <YAxis
                stroke="#6b7280"
                tickLine={false}
                axisLine={false}
                tickFormatter={FORMATS[format].axis}
                allowDecimals={format !== "number"} // no "0.5 orders" ticks
                tick={{ fontSize: 12 }}
                width={52}
            />
            <Tooltip
                content={<ChartTooltip color={color} label={tooltipLabel} format={format} sub={tooltipSub} />}
                cursor={variant === "bar" ? { fill: "rgba(255,255,255,0.04)" } : { stroke: "rgba(255,255,255,0.15)" }}
            />
        </>
    );

    const margin = { top: 8, right: 8, bottom: 0, left: 0 };

    return (
        <ResponsiveContainer width="100%" height="100%">
            {variant === "bar" ? (
                <BarChart data={points} margin={margin}>
                    {shared}
                    <Bar
                        dataKey={dataKey}
                        fill={color}
                        radius={[4, 4, 0, 0]}
                        maxBarSize={28}
                        isAnimationActive={false}
                    />
                </BarChart>
            ) : (
                <AreaChart data={points} margin={margin}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    {shared}
                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke={color}
                        strokeWidth={2.5}
                        fill={`url(#${gradientId})`}
                        dot={false}
                        activeDot={{ r: 5, strokeWidth: 0 }}
                        isAnimationActive={false} // no re-animation on every refresh
                    />
                </AreaChart>
            )}
        </ResponsiveContainer>
    );
});

/* -------------------------------------------------------------------------- */
/*  Shared chart card                                                          */
/* -------------------------------------------------------------------------- */

/**
 * @param {string}   title
 * @param {string}   dataKey      "revenue" | "orders" | "refunds"
 * @param {string}   color        hex colour of the series
 * @param {string}   accent       full Tailwind class for the active tab, e.g. "bg-emerald-600"
 * @param {string}   format       "currency" | "number"
 * @param {string}   variant      "area" | "bar"
 * @param {boolean}  invertDelta  true when an increase is bad (refunds)
 * @param {Array}    metrics      [{ label, value: (totals, points, unit) => string }]
 * @param {Function} tooltipSub   (point) => string, optional second tooltip line
 */
export default function TimeSeriesChart({
    title,
    dataKey,
    color,
    accent = "bg-indigo-600",
    format = "number",
    variant = "area",
    tooltipLabel = title,
    tooltipSub,
    invertDelta = false,
    metrics = [],
    emptyText = "No data in this period.",
    initialRange = "12m",
}) {
    const [range, setRange] = useState(initialRange);
    const { data, status, refreshing, reload } = useSeries(range);

    const points = data?.points;
    const totals = data?.meta?.totals;
    const unit = data?.meta?.unit || "month";

    const isEmpty = useMemo(
        () => !points?.length || points.every((p) => !p[dataKey]),
        [points, dataKey]
    );

    // Only the very first load for a range shows the skeleton
    if (!data && status !== "error") return <Skeleton />;

    const activeRange = RANGES.find((r) => r.id === range);

    return (
        <section className="rounded-2xl border border-white/5 bg-[#1a1a1a] p-5 sm:p-6">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-base font-semibold text-white">{title}</h2>

                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <p className="text-3xl font-bold text-white tabular-nums">
                            {FORMATS[format].total(totals?.[dataKey] || 0)}
                        </p>
                        <Delta value={data?.meta?.change?.[dataKey]} invert={invertDelta} />
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                        {activeRange?.hint} · compared with the previous period
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={reload}
                        disabled={refreshing}
                        aria-label="Refresh chart"
                        title="Refresh"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
                    >
                        <FiRefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
                    </button>

                    <div role="tablist" className="flex rounded-lg border border-white/10 bg-[#111] p-1">
                        {RANGES.map((r) => (
                            <button
                                key={r.id}
                                type="button"
                                role="tab"
                                aria-selected={range === r.id}
                                onClick={() => setRange(r.id)}
                                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${range === r.id ? `${accent} text-white` : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Quick metrics */}
            {metrics.length > 0 && data && (
                <div className="mt-5 grid grid-cols-3 gap-4 border-y border-white/5 py-3">
                    {metrics.map((m) => (
                        <Metric key={m.label} label={m.label} value={m.value(totals || {}, points || [], unit)} />
                    ))}
                </div>
            )}

            {/* Chart */}
            <div className="mt-5 h-[300px] w-full">
                {status === "error" && !data ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                        <FiAlertTriangle className="text-red-400" size={24} />
                        <p className="text-sm text-gray-400">Couldn’t load this chart.</p>
                        <button
                            type="button"
                            onClick={reload}
                            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15"
                        >
                            Try again
                        </button>
                    </div>
                ) : isEmpty ? (
                    <div className="flex h-full items-center justify-center text-sm text-gray-500">{emptyText}</div>
                ) : (
                    <Plot
                        points={points}
                        unit={unit}
                        dataKey={dataKey}
                        color={color}
                        variant={variant}
                        format={format}
                        tooltipLabel={tooltipLabel}
                        tooltipSub={tooltipSub}
                    />
                )}
            </div>
        </section>
    );
}
