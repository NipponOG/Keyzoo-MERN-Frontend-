"use client";

import TimeSeriesChart, { formatINR, formatNumber, formatPercent } from "@/components/dashboard/TimeSeriesChart";

const METRICS = [
    {
        label: "Refunded orders",
        value: (t, points) => formatNumber(points.reduce((n, p) => n + (p.refundedOrders || 0), 0)),
    },
    {
        // refunded money as a share of everything that was paid or refunded
        label: "Refund rate",
        value: (t) => {
            const base = (t.revenue || 0) + (t.refunds || 0);
            return base ? formatPercent((t.refunds / base) * 100) : "0%";
        },
    },
    { label: "Net revenue", value: (t) => formatINR(t.revenue) },
];

const tooltipSub = (p) =>
    `${formatNumber(p.refundedOrders)} refunded order${p.refundedOrders === 1 ? "" : "s"}`;

export default function RefundsChart(props) {
    return (
        <TimeSeriesChart
            title="Refunds Overview"
            dataKey="refunds"
            color="#EF4444"
            accent="bg-red-600"
            format="currency"
            variant="bar"
            invertDelta
            tooltipLabel="Refunds"
            tooltipSub={tooltipSub}
            metrics={METRICS}
            emptyText="No refunds in this period."
            {...props}
        />
    );
}
