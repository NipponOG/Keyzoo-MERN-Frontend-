import { memo, useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { MdContentCopy, MdOutlineKeyboardArrowLeft, MdOutlineKeyboardArrowRight } from "react-icons/md";
import { FaSearch } from "react-icons/fa";
import adminFetch from "@/lib/adminFetch";
import GlassCard from "@/components/GlassCard";
import Modal from "@/components/dashboard/Modal";
import { useDebounced, useHotkeys, useLatest, usePolling } from "@/hook/useDashboard";

const FILTERS = [["", "All"], ["completed", "Completed"], ["partial", "Partial"], ["pending", "Pending"], ["manual", "Manual"]];

const TONES = {
    completed: { badge: "bg-green-500/15 text-green-400", bar: "bg-green-500" },
    partial: { badge: "bg-yellow-500/15 text-yellow-400", bar: "bg-yellow-500" },
    pending: { badge: "bg-red-500/15 text-red-400", bar: "bg-red-500" },
    cancelled: { badge: "bg-white/10 text-gray-300", bar: "bg-gray-500" },
};

const REFUND_LABELS = {
    refund_pending: ["Refund in progress", "bg-blue-500/15 text-blue-400"],
    refunded: ["Refunded", "bg-green-500/15 text-green-400"],
    refund_failed: ["Refund failed", "bg-red-500/15 text-red-400"],
};

const getPages = (page, total) => {
    const pages = [];
    for (let i = 1; i <= total; i++) {
        if (i === 1 || i === total || Math.abs(i - page) <= 1) pages.push(i);
        else if (Math.abs(i - page) === 2) pages.push("...");
    }
    return pages;
};

function CopyValue({ label, value }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <button type="button" onClick={copy} title={`Copy ${label}`} className="flex max-w-full items-center gap-2 text-left">
            <span className="break-all">{value}</span>
            <MdContentCopy className="shrink-0 text-gray-500" />
            {copied && <span className="text-xs text-green-400">Copied</span>}
        </button>
    );
}

const OrderCard = memo(function OrderCard({ order, busy, onAction }) {
    const assigned = order.totalKeysAssigned || 0;
    const required = order.totalKeysRequired || 0;
    const percentage = required > 0 ? Math.round((assigned / required) * 100) : 0;
    const tone = TONES[order.deliveryStatus] || TONES.pending;
    const button = "rounded-lg px-3 py-2 disabled:opacity-50";
    const refund = REFUND_LABELS[order.paymentStatus];
    const cancelled = order.status === "cancelled";
    const canCancel = !cancelled && !refund;

    return (
        <article className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="font-semibold"><CopyValue label="order number" value={order.orderNumber} /></div>
                    <div className="text-gray-400"><CopyValue label="email" value={order.deliveryEmail} /></div>
                </div>
                <div className="flex gap-2 text-xs font-medium">
                    {order.manualDeliveryRequired && <span className="rounded-full bg-orange-500/15 px-3 py-1 text-orange-400">⚠ Manual</span>}
                    {refund && <span className={`rounded-full px-3 py-1 ${refund[1]}`}>{refund[0]}</span>}
                    <span className={`rounded-full px-3 py-1 capitalize ${tone.badge}`}>{order.deliveryStatus}</span>
                </div>
            </div>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full ${tone.bar}`} style={{ width: `${percentage}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-gray-400">{assigned} of {required} keys delivered ({percentage}%)</p>

            <div className="mt-3 flex flex-wrap gap-2">
                {!cancelled && !refund && order.deliveryStatus !== "completed" && (
                    <button type="button" disabled={busy} onClick={() => onAction("send", order)} className={`${button} bg-green-600 hover:bg-green-700`}>
                        {busy ? "Working..." : "Send Keys"}
                    </button>
                )}
                <button type="button" onClick={() => onAction("details", order)} className={`${button} bg-white/10 hover:bg-white/20`}>Details</button>
                <button type="button" disabled={busy} onClick={() => onAction("resend", order)} className={`${button} bg-white/10 hover:bg-white/20`}>Resend Key</button>
                {canCancel && (
                    <button type="button" disabled={busy} onClick={() => onAction("cancel", order)} className={`${button} text-orange-400 hover:bg-orange-500/20`}>
                        {order.paymentStatus === "paid" || order.paymentReview ? "Cancel & Refund" : "Cancel"}
                    </button>
                )}
                {order.paymentStatus === "refund_failed" && (
                    <button type="button" disabled={busy} onClick={() => onAction("retry", order)} className={`${button} bg-orange-600 hover:bg-orange-700`}>Retry Refund</button>
                )}
                <button type="button" disabled={busy} onClick={() => onAction("delete", order)} className={`${button} ml-auto text-red-400 hover:bg-red-500/20`}>Delete</button>
            </div>
        </article>
    );
});

const ACTIONS = {
    send: { url: "/admin/manual-send" },
    resend: { url: "/admin/resend-order", confirm: "Resend keys for order" },
    delete: { url: "/admin/delete-order", confirm: "Permanently delete order" },
    cancel: { url: "/admin/cancel-order", confirm: "Cancel (and refund any payment for) order" },
    retry: { url: (order) => `/admin/refunds/${order.refund?.refundId}/retry`, confirm: "Retry the refund for order" },
};

function OrdersSection({ stats, refreshStats }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [busyIds, setBusyIds] = useState(() => new Set());
    const [details, setDetails] = useState(null);
    const searchRef = useRef(null);
    const debouncedSearch = useDebounced(search);
    const nextRequest = useLatest();

    const fetchOrders = useCallback(async () => {
        const isLatest = nextRequest();

        try {
            const params = new URLSearchParams({ page, pageSize: 10, search: debouncedSearch, status });
            const data = await adminFetch(`/admin/orders?${params}`);
            if (!isLatest()) return;
            setOrders(data.data || []);
            setTotalPages(data.meta?.pagination?.pageCount || 1);
        } catch (error) {
            console.error("Failed to fetch orders:", error);
        } finally {
            if (isLatest()) setLoading(false);
        }
    }, [page, debouncedSearch, status, nextRequest]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    usePolling(fetchOrders);

    // Deleting the last order on a page shouldn't leave you on an empty one.
    useEffect(() => {
        if (page > totalPages) setPage(totalPages);
    }, [page, totalPages]);

    // Always call the newest fetchOrders without re-creating onAction (keeps cards memoized).
    const fetchRef = useRef(fetchOrders);
    useEffect(() => {
        fetchRef.current = fetchOrders;
    }, [fetchOrders]);

    const onAction = useCallback(
        async (type, order) => {
            if (type === "details") return setDetails(order);

            const action = ACTIONS[type];
            if (action.confirm && !window.confirm(`${action.confirm} ${order.orderNumber}?`)) return;

            const body = { orderId: order._id };

            if (type === "cancel" && order.gameKeysAssigned) {
                if (!window.confirm("Keys were already delivered to this customer. Refund anyway?")) return;
                body.allowDelivered = true;
            }

            const setBusy = (on) =>
                setBusyIds((prev) => {
                    const next = new Set(prev);
                    on ? next.add(order._id) : next.delete(order._id);
                    return next;
                });

            try {
                setBusy(true);
                const url = typeof action.url === "function" ? action.url(order) : action.url;
                const result = await adminFetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });
                if (type === "cancel" || type === "retry") alert(result?.message);
                if (type !== "resend") await Promise.all([fetchRef.current(), refreshStats()]);
            } catch (error) {
                console.error(`Order ${type} failed:`, error);
                alert(error.message || "Something went wrong.");
            } finally {
                setBusy(false);
            }
        },
        [refreshStats]
    );

    const exportOrders = async () => {
        try {
            const token = localStorage.getItem("jwt");
            const response = await fetch("/api/admin/export-orders", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!response.ok) throw new Error(`Export failed (${response.status})`);

            const url = window.URL.createObjectURL(await response.blob());
            const a = document.createElement("a");
            a.href = url;
            a.download = `orders-${Date.now()}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    };

    useHotkeys((e, typing) => {
        const key = e.key.toLowerCase();

        if (e.ctrlKey && e.shiftKey && key === "f") {
            e.preventDefault();
            searchRef.current?.focus();
        } else if (e.ctrlKey && key === "e") {
            e.preventDefault();
            exportOrders();
        } else if (e.key === "Escape") {
            setSearch("");
            setPage(1);
            setDetails(null);
            searchRef.current?.blur();
        } else if (!typing && e.key === "ArrowRight") {
            setPage((p) => Math.min(totalPages, p + 1));
        } else if (!typing && e.key === "ArrowLeft") {
            setPage((p) => Math.max(1, p - 1));
        }
    });

    const pageButton = "min-w-9 rounded-lg px-3 py-1.5 disabled:opacity-40";

    return (
        <section className="rounded-2xl border border-white/10 bg-[#161616] p-4 text-white sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Image src="https://res.cloudinary.com/dblttl9bh/image/upload/v1778325665/Chat_GPT_Image_May_9_2026_04_48_26_PM_1_113ae62610.png" alt="Logo" width={90} height={75} />
                    <h2 className="text-lg font-semibold">Orders</h2>
                </div>
                <button type="button" onClick={exportOrders} className="rounded-xl border border-white/10 bg-[#202020] px-4 py-2.5 text-sm font-medium hover:bg-[#292929]">
                    Export Orders CSV
                </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <GlassCard title="Total" value={stats.total} />
                <GlassCard title="Pending" value={stats.pending} />
                <GlassCard title="Partial" value={stats.partial} />
                <GlassCard title="Completed" value={stats.completed} />
                <GlassCard title="Manual" value={stats.manual} />
            </div>

            <div className="my-4 flex flex-col gap-3 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500" />
                    <input
                        ref={searchRef}
                        value={search}
                        onChange={(e) => {
                            setPage(1);
                            setSearch(e.target.value);
                        }}
                        placeholder="Search order number...  (Ctrl Shift F)"
                        aria-label="Search orders"
                        className="h-11 w-full rounded-xl border border-white/10 bg-[#202020] pl-11 pr-4 text-sm outline-none focus:border-indigo-500"
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    {FILTERS.map(([value, label]) => (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={status === value}
                            onClick={() => {
                                setPage(1);
                                setStatus(value);
                            }}
                            className={`rounded-full px-3 py-1.5 text-xs ${status === value ? "bg-white text-black" : "bg-white/5 hover:bg-white/10"}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {orders.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-500">{loading ? "Loading orders..." : "No orders match."}</p>
            ) : (
                <div className="grid gap-3 xl:grid-cols-2">
                    {orders.map((order) => (
                        <OrderCard key={order._id} order={order} busy={busyIds.has(order._id)} onAction={onAction} />
                    ))}
                </div>
            )}

            <nav className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm" aria-label="Order pages">
                <button type="button" aria-label="Previous page" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className={`${pageButton} bg-white/5`}>
                    <MdOutlineKeyboardArrowLeft className="text-xl" />
                </button>
                {getPages(page, totalPages).map((p, i) => (
                    <button key={i} type="button" onClick={() => setPage(p)} disabled={p === "..."} className={`${pageButton} ${page === p ? "bg-white text-black" : "bg-white/5"}`}>
                        {p}
                    </button>
                ))}
                <button type="button" aria-label="Next page" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className={`${pageButton} bg-white/5`}>
                    <MdOutlineKeyboardArrowRight className="text-xl" />
                </button>
            </nav>

            {details && (
                <Modal title={`Order ${details.orderNumber}`} onClose={() => setDetails(null)}>
                    {details.assignedKeys?.length ? (
                        details.assignedKeys.map((k, i) => (
                            <p key={i} className="break-all border-b border-white/5 py-2 text-sm">{k.product} → {k.key}</p>
                        ))
                    ) : (
                        <p className="text-sm text-gray-500">No keys assigned yet.</p>
                    )}
                </Modal>
            )}
        </section>
    );
}

export default memo(OrdersSection);
