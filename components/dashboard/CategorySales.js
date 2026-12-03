import { useCallback, useEffect, useState } from "react";
import adminFetch from "@/lib/adminFetch";
import { useLatest, usePolling } from "@/hook/useDashboard";

const formatMoney = (amount, currency) => {
    try {
        return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
    } catch {
        return `${currency} ${amount}`;
    }
};

const formatMonth = (month) =>
    new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

export default function CategorySales() {
    const [month, setMonth] = useState(""); // "" = current month, decided by the server
    const [report, setReport] = useState(null);
    const [error, setError] = useState("");
    const nextRequest = useLatest();

    const load = useCallback(async () => {
        const isLatest = nextRequest();

        try {
            const query = month ? `?month=${month}` : "";
            const response = await adminFetch(`/admin/dashboard/category-sales/monthly${query}`);
            if (!response?.data?.currencies) throw new Error(response?.message || "Unexpected response");
            if (!isLatest()) return;

            setReport(response.data);
            setError("");
        } catch (err) {
            console.error("Failed to load category sales:", err);
            if (isLatest()) setError("Couldn't load category sales.");
        }
    }, [month, nextRequest]);

    useEffect(() => {
        setReport(null);
        setError("");
        load();
    }, [load]);

    // Keeps totals fresh and rolls over to the new month on its own.
    usePolling(load);

    return (
        <section className="rounded-2xl border border-white/10 bg-[#161616] p-5 text-white">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-semibold">Category Sales</h3>
                    <p className="text-xs text-gray-400">{report ? formatMonth(report.month) : "Monthly"}</p>
                </div>
                <input
                    type="month"
                    aria-label="Month"
                    value={month || report?.month || ""}
                    onChange={(e) => setMonth(e.target.value)}
                    className="rounded-lg border border-white/10 bg-[#202020] px-2 py-1.5 text-xs text-white [color-scheme:dark]"
                />
            </div>

            {error && (
                <p className="mb-4 text-sm text-red-400">
                    {error}{" "}
                    <button type="button" onClick={load} className="underline">Retry</button>
                </p>
            )}

            {!report && !error && <p className="text-sm text-gray-500">Loading...</p>}

            {report?.currencies.length === 0 && <p className="text-sm text-gray-500">No paid sales this month.</p>}

            {report?.currencies.map(({ currency, total, categories }) => (
                <div key={currency} className="mb-6 last:mb-0">
                    <p className="mb-4 text-2xl font-bold">{formatMoney(total, currency)}</p>

                    <ul className="space-y-4">
                        {categories.map((item) => (
                            <li key={item.name}>
                                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                                    <span>{item.name}</span>
                                    <span className="font-medium">{formatMoney(item.amount, currency)}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                    <div className="h-full rounded-full bg-blue-500" style={{ width: `${item.percent}%` }} />
                                </div>
                                <p className="mt-1 text-xs text-gray-500">
                                    {item.percent}% · {item.units} sold
                                </p>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </section>
    );
}
