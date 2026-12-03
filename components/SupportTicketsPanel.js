import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MdOutlineKeyboardArrowLeft, MdOutlineKeyboardArrowRight } from "react-icons/md";

/* ------------------------------------------------------------------
   Everything below that does not depend on props lives outside the
   component, so it is created once instead of on every render.
------------------------------------------------------------------- */

const STATUS = {
    open: { label: "Open", badge: "border-blue-500/20 bg-blue-500/10 text-blue-400", dot: "bg-blue-400" },
    in_progress: { label: "In Progress", badge: "border-purple-500/20 bg-purple-500/10 text-purple-400", dot: "bg-purple-400" },
    waiting_for_customer: { label: "Waiting for Customer", badge: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400", dot: "bg-yellow-400" },
    resolved: { label: "Resolved", badge: "border-green-500/20 bg-green-500/10 text-green-400", dot: "bg-green-400" },
    closed: { label: "Closed", badge: "border-gray-500/20 bg-gray-500/10 text-gray-400", dot: "bg-gray-500" },
};

const PRIORITY = {
    urgent: { label: "Urgent", text: "text-red-400", bar: "bg-red-500" },
    high: { label: "High", text: "text-orange-400", bar: "bg-orange-400" },
    normal: { label: "Normal", text: "text-blue-400", bar: "bg-blue-400" },
    low: { label: "Low", text: "text-gray-500", bar: "bg-gray-600" },
};

const FALLBACK_STATUS = STATUS.closed;
const FALLBACK_PRIORITY = PRIORITY.low;

// Creating a date formatter is slow, so make one and reuse it for every row.
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
});

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

const titleCase = (value = "") =>
    value.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const SEARCH_DELAY = 350;
const SKELETON_ROWS = [0, 1, 2, 3];

const controlClass =
    "h-10 rounded-lg border border-white/10 bg-[#232323] px-3 text-sm outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20";

/* ------------------------------------------------------------------ */

const TicketRow = memo(function TicketRow({ ticket }) {
    const status = STATUS[ticket.status] ?? { ...FALLBACK_STATUS, label: titleCase(ticket.status) || "Unknown" };
    const priority = PRIORITY[ticket.priority] ?? FALLBACK_PRIORITY;
    const priorityLabel = PRIORITY[ticket.priority] ? priority.label : titleCase(ticket.priority);

    return (
        // content-visibility skips layout and paint for rows that are off screen
        <li className="group relative overflow-hidden rounded-xl border border-white/5 bg-white/[0.03] transition-colors [contain-intrinsic-size:auto_92px] [content-visibility:auto] hover:border-white/10 hover:bg-white/[0.05]">
            <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${priority.bar}`} />

            <div className="flex flex-col gap-4 py-4 pl-5 pr-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-white">{ticket.ticketNumber}</span>

                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium ${status.badge}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                            {status.label}
                        </span>

                        {priorityLabel && (
                            <span className={`text-[11px] font-medium ${priority.text}`}>{priorityLabel} priority</span>
                        )}
                    </div>

                    <h3 className="mt-2 truncate text-sm font-medium text-gray-100">{ticket.subject || "No subject"}</h3>

                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>
                            Order: <span className="text-gray-400">{ticket.orderNumber || "N/A"}</span>
                        </span>
                        {ticket.item?.title && <span className="max-w-[300px] truncate">{ticket.item.title}</span>}
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                    <div className="hidden text-right sm:block">
                        <p className="text-[11px] text-gray-600">Updated</p>
                        <p className="mt-0.5 text-xs text-gray-400">{formatDate(ticket.updatedAt)}</p>
                    </div>

                    {/* prefetch off: an admin list can have many rows, and each prefetch is a request */}
                    <Link
                        href={`/admin/tickets/${encodeURIComponent(ticket.ticketNumber)}`}
                        prefetch={false}
                        className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    >
                        Manage
                    </Link>
                </div>
            </div>
        </li>
    );
});

function SkeletonRows() {
    return SKELETON_ROWS.map((n) => (
        <li key={n} className="h-[92px] animate-pulse rounded-xl border border-white/5 bg-white/[0.03]" />
    ));
}

function EmptyState({ filtered, onClear }) {
    return (
        <li className="rounded-xl border border-dashed border-white/10 px-4 py-14 text-center">
            <p className="text-sm font-medium text-gray-300">
                {filtered ? "No tickets match your filters" : "No support tickets yet"}
            </p>
            <p className="mt-1 text-xs text-gray-500">
                {filtered ? "Try a different search or clear the filters." : "New customer requests will show up here."}
            </p>
            {filtered && (
                <button
                    type="button"
                    onClick={onClear}
                    className="mt-4 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:bg-white/10"
                >
                    Clear filters
                </button>
            )}
        </li>
    );
}

/**
 * Props
 *  tickets, loading, page, totalPages
 *  search, status, priority            current filter values
 *  onSearchChange, onStatusChange, onPriorityChange, onPageChange   (value) => void
 */
function SupportTicketsPanel({
    tickets = [],
    loading = false,
    search = "",
    status = "",
    priority = "",
    page = 1,
    totalPages = 1,
    onSearchChange,
    onStatusChange,
    onPriorityChange,
    onPageChange,
}) {
    // The box updates instantly; the parent (and your API) only hear about it
    // once typing pauses, so one search sends one request, not one per key.
    const [draft, setDraft] = useState(search);
    const callbacks = useRef({});
    const lastSent = useRef(search);
    callbacks.current = { onSearchChange, onPageChange };

    useEffect(() => {
        // Only copy values the parent changed on its own (e.g. Clear filters),
        // never the one we just sent, or fast typing could be overwritten.
        if (search !== lastSent.current) {
            lastSent.current = search;
            setDraft(search);
        }
    }, [search]);

    useEffect(() => {
        if (draft === search) return;
        const timer = setTimeout(() => {
            lastSent.current = draft;
            callbacks.current.onPageChange?.(1);
            callbacks.current.onSearchChange?.(draft);
        }, SEARCH_DELAY);
        return () => clearTimeout(timer);
    }, [draft, search]);

    const hasFilters = Boolean(draft || search || status || priority);
    const firstLoad = loading && tickets.length === 0;

    const changeFilter = (callback) => (event) => {
        onPageChange?.(1);
        callback?.(event.target.value);
    };

    const clearFilters = () => {
        lastSent.current = "";
        setDraft("");
        onPageChange?.(1);
        onSearchChange?.("");
        onStatusChange?.("");
        onPriorityChange?.("");
    };

    return (
        <section className="rounded-2xl border border-[#23262d] bg-[#1b1b1b] p-4 sm:p-6" aria-labelledby="tickets-heading">
            <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <h2 id="tickets-heading" className="text-xl font-semibold text-white">
                        Support Tickets
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">Manage customer support requests and complaints.</p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                        type="search"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Search tickets..."
                        aria-label="Search tickets"
                        className={`${controlClass} w-full text-white placeholder:text-gray-500 sm:w-[240px]`}
                    />

                    <select
                        value={status}
                        onChange={changeFilter(onStatusChange)}
                        aria-label="Filter by status"
                        className={`${controlClass} text-gray-300`}
                    >
                        <option value="">All Status</option>
                        {Object.entries(STATUS).map(([value, { label }]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={priority}
                        onChange={changeFilter(onPriorityChange)}
                        aria-label="Filter by priority"
                        className={`${controlClass} text-gray-300`}
                    >
                        <option value="">All Priority</option>
                        {Object.entries(PRIORITY)
                            .reverse()
                            .map(([value, { label }]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                    </select>
                </div>
            </header>

            {/* While a new page or filter loads, the old rows stay (dimmed) instead of flashing to skeletons */}
            <ul
                className={`mt-6 space-y-3 transition-opacity ${loading && !firstLoad ? "opacity-50" : ""}`}
                aria-busy={loading}
            >
                {firstLoad ? (
                    <SkeletonRows />
                ) : tickets.length === 0 ? (
                    <EmptyState filtered={hasFilters} onClear={clearFilters} />
                ) : (
                    tickets.map((ticket) => <TicketRow key={ticket._id} ticket={ticket} />)
                )}
            </ul>

            {totalPages > 1 && (
                <nav className="mt-5 flex items-center justify-center gap-2" aria-label="Ticket pages">
                    <button
                        type="button"
                        onClick={() => onPageChange?.(Math.max(1, page - 1))}
                        disabled={page === 1}
                        aria-label="Previous page"
                        className="rounded-lg bg-white/5 p-2 text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                        <MdOutlineKeyboardArrowLeft className="text-xl" />
                    </button>

                    <span className="px-3 text-xs text-gray-500" aria-live="polite">
                        Page {page} of {totalPages}
                    </span>

                    <button
                        type="button"
                        onClick={() => onPageChange?.(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        aria-label="Next page"
                        className="rounded-lg bg-white/5 p-2 text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                        <MdOutlineKeyboardArrowRight className="text-xl" />
                    </button>
                </nav>
            )}
        </section>
    );
}

export default memo(SupportTicketsPanel);