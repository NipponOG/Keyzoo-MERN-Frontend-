"use client";

import TimeSeriesChart, { formatINR, formatNumber } from "@/components/dashboard/TimeSeriesChart";

// Defined once at module level so the props never change between renders
const METRICS = [
    { label: "Paid orders", value: (t) => formatNumber(t.orders) },
    { label: "Avg. order value", value: (t) => formatINR(t.avgOrderValue) },
    { label: "Refunds", value: (t) => formatINR(t.refunds) },
];

const tooltipSub = (p) => `${formatNumber(p.orders)} paid order${p.orders === 1 ? "" : "s"}`;

export default function SalesChart(props) {
    return (
        <TimeSeriesChart
            title="Revenue Overview"
            dataKey="revenue"
            color="#10B981"
            accent="bg-emerald-600"
            format="currency"
            variant="area"
            tooltipLabel="Revenue"
            tooltipSub={tooltipSub}
            metrics={METRICS}
            emptyText="No paid orders in this period."
            {...props}
        />
    );
}
