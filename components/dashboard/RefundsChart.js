"use client";

import TimeSeriesChart, { formatINR, formatNumber, formatPercent } from "@/components/dashboard/TimeSeriesChart";

// Refunds as a percentage of revenue. A dash when there is no revenue to compare with.
const refundRate = (refunds, revenue) => (revenue ? formatPercent((refunds / revenue) * 100) : "—");

// Defined once at module level so the props never change between renders
const METRICS = [
    { label: "Refund rate", value: (t) => refundRate(t.refunds, t.revenue) },
    {
        label: "Highest",
        value: (t, points) => formatINR(points.reduce((max, p) => Math.max(max, p.refunds || 0), 0)),
    },
    {
        label: "Average",
        value: (t, points, unit) =>
            `${formatINR(points.length ? (t.refunds || 0) / points.length : 0)} / ${unit}`,
    },
];

const tooltipSub = (p) =>
    p.revenue
        ? `${refundRate(p.refunds, p.revenue)} of ${formatINR(p.revenue)} revenue`
        : `No revenue, ${formatNumber(p.orders)} paid orders`;

export default function RefundsChart(props) {
    return (
        <TimeSeriesChart
            title="Refunds Overview"
            dataKey="refunds"
            color="#EF4444"
            accent="bg-red-600"
            format="currency"
            variant="bar" // refunds are occasional, so bars don't imply a trend between them
            invertDelta // an increase shows in red
            tooltipLabel="Refunds"
            tooltipSub={tooltipSub}
            metrics={METRICS}
            emptyText="No refunds in this period."
            {...props}
        />
    );
}