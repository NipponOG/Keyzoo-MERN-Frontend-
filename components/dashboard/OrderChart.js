"use client";

import TimeSeriesChart, { formatNumber, formatPercent } from "@/components/dashboard/TimeSeriesChart";

const METRICS = [
    { label: "Orders placed", value: (t) => formatNumber(t.placed) },
    {
        // paid / placed: how many checkouts actually turned into a sale
        label: "Conversion",
        value: (t) => (t.placed ? formatPercent((t.orders / t.placed) * 100) : "—"),
    },
    {
        label: "Avg. per period",
        value: (t, points) => (points.length ? (t.orders / points.length).toFixed(1) : "0"),
    },
];

const tooltipSub = (p) => `${formatNumber(p.placed)} placed · ${formatNumber(p.orders)} paid`;

export default function OrderChart(props) {
    return (
        <TimeSeriesChart
            title="Order Overview"
            dataKey="orders"
            color="#3B82F6"
            accent="bg-blue-600"
            format="number"
            variant="bar"
            tooltipLabel="Paid orders"
            tooltipSub={tooltipSub}
            metrics={METRICS}
            emptyText="No paid orders in this period."
            {...props}
        />
    );
}
