import {
    memo,
    useCallback,
    useDeferredValue,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import Image from "next/image";
import {
    FiAlertTriangle,
    FiCheck,
    FiCheckCircle,
    FiCopy,
    FiEdit2,
    FiEye,
    FiEyeOff,
    FiLoader,
    FiSearch,
    FiTrash2,
    FiX,
} from "react-icons/fi";
import { getStrapiMedia } from "@/lib/getStrapiMedia";
import adminFetch from "@/lib/adminFetch";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                  */
/* -------------------------------------------------------------------------- */

const ROW_HEIGHT = 60;
const OVERSCAN = 8;
const MASK = "••••••••••••••••••••";
const FALLBACK_IMAGE = "/keyzoo-fallback.png";

// Stable reference: a `keys = []` default creates a NEW array every render,
// which would re-trigger the sync effect below in an endless loop.
const NO_KEYS = [];

const FILTERS = [
    { id: "all", label: "All" },
    { id: "available", label: "Available" },
    { id: "sold", label: "Sold" },
];

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // Fallback for non-HTTPS admin panels / older browsers
        const el = document.createElement("textarea");
        el.value = text;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
    }
}

/* -------------------------------------------------------------------------- */
/*  Row (memoized: only rows whose props change re-render)                     */
/* -------------------------------------------------------------------------- */

const KeyRow = memo(function KeyRow({
    item,
    index,
    selected,
    revealed,
    editing,
    saving,
    copied,
    onToggleSelect,
    onToggleReveal,
    onCopy,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onAskDelete,
}) {
    const [draft, setDraft] = useState(item.code);

    // The draft lives in the row, so typing never re-renders the whole list
    useEffect(() => {
        if (editing) setDraft(item.code);
    }, [editing, item.code]);

    const sold = !item.isAvailable;

    const iconBtn =
        "flex h-9 w-9 items-center justify-center rounded-lg transition disabled:cursor-not-allowed disabled:opacity-30";

    return (
        <div
            style={{ position: "absolute", top: index * ROW_HEIGHT, height: ROW_HEIGHT, left: 0, right: 0 }}
            className={`grid grid-cols-[24px_1fr_96px_auto] items-center gap-4 border-b border-white/5 px-5 ${selected ? "bg-indigo-500/10" : "hover:bg-white/[0.03]"
                }`}
        >
            <input
                type="checkbox"
                checked={selected}
                disabled={sold}
                onChange={() => onToggleSelect(item._id)}
                aria-label="Select key"
                title={sold ? "Sold keys cannot be deleted" : undefined}
                className="h-4 w-4 cursor-pointer accent-indigo-500 disabled:cursor-not-allowed disabled:opacity-30"
            />

            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={() => onToggleReveal(item._id)}
                    aria-label={revealed ? "Hide key" : "Show key"}
                    className="shrink-0 text-gray-500 transition hover:text-white"
                >
                    {revealed ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>

                {editing ? (
                    <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        autoFocus
                        spellCheck={false}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") onSaveEdit(item._id, draft);
                            if (e.key === "Escape") onCancelEdit();
                        }}
                        className="min-w-0 flex-1 rounded-lg border border-indigo-500/60 bg-[#0f0f0f] px-3 py-2 font-mono text-sm text-white outline-none focus:border-indigo-400"
                    />
                ) : (
                    <span className="truncate font-mono text-sm text-white">
                        {revealed ? item.code : MASK}
                    </span>
                )}
            </div>

            <span
                className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium ${sold ? "bg-red-500/15 text-red-400" : "bg-green-500/15 text-green-400"
                    }`}
            >
                {sold ? "Sold" : "Available"}
            </span>

            <div className="flex justify-end gap-1.5">
                <button
                    type="button"
                    onClick={() => onCopy(item)}
                    title="Copy"
                    aria-label="Copy key"
                    className={`${iconBtn} bg-white/5 text-gray-300 hover:bg-white/10`}
                >
                    {copied ? <FiCheck size={16} className="text-green-400" /> : <FiCopy size={16} />}
                </button>

                {editing ? (
                    <>
                        <button
                            type="button"
                            onClick={() => onSaveEdit(item._id, draft)}
                            disabled={saving}
                            title="Save"
                            aria-label="Save"
                            className={`${iconBtn} bg-green-500/15 text-green-400 hover:bg-green-500/25`}
                        >
                            {saving ? <FiLoader size={16} className="animate-spin" /> : <FiCheck size={16} />}
                        </button>
                        <button
                            type="button"
                            onClick={onCancelEdit}
                            disabled={saving}
                            title="Cancel"
                            aria-label="Cancel"
                            className={`${iconBtn} bg-white/5 text-gray-400 hover:bg-white/10`}
                        >
                            <FiX size={16} />
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={() => onStartEdit(item._id)}
                        disabled={sold}
                        title={sold ? "Sold keys cannot be edited" : "Edit"}
                        aria-label="Edit key"
                        className={`${iconBtn} bg-white/5 text-gray-300 hover:bg-white/10`}
                    >
                        <FiEdit2 size={16} />
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => onAskDelete(item._id)}
                    disabled={sold}
                    title={sold ? "Sold keys cannot be deleted" : "Delete"}
                    aria-label="Delete key"
                    className={`${iconBtn} bg-red-500/10 text-red-400 hover:bg-red-500/20`}
                >
                    <FiTrash2 size={16} />
                </button>
            </div>
        </div>
    );
});

/* -------------------------------------------------------------------------- */
/*  Modal                                                                      */
/* -------------------------------------------------------------------------- */

export default function ViewKeysModal({ product, keys = NO_KEYS, onClose, onDelete }) {
    const [localKeys, setLocalKeys] = useState(keys);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");

    const [selected, setSelected] = useState(() => new Set());
    const [revealed, setRevealed] = useState(() => new Set());
    const [revealAll, setRevealAll] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [savingEdit, setSavingEdit] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    const [confirm, setConfirm] = useState(null); // { ids: string[] }
    const [deleting, setDeleting] = useState(false);
    const [notice, setNotice] = useState(null); // { type, message }

    const [scrollTop, setScrollTop] = useState(0);
    const [viewportH, setViewportH] = useState(600);

    const scrollRef = useRef(null);
    const rafRef = useRef(0);
    const headerCheckRef = useRef(null);

    // Refs keep handlers stable, so memoized rows are not re-rendered by
    // every state change.
    const keysRef = useRef(localKeys);
    keysRef.current = localKeys;
    const onDeleteRef = useRef(onDelete);
    onDeleteRef.current = onDelete;
    const editingIdRef = useRef(editingId);
    editingIdRef.current = editingId;

    /* ---- lifecycle ---------------------------------------------------------- */

    useEffect(() => {
        setLocalKeys(keys);
    }, [keys]);

    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key !== "Escape" || editingIdRef.current) return; // the row handles it
            if (confirm) setConfirm(null);
            else if (!deleting) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [confirm, deleting, onClose]);

    useEffect(() => {
        if (!notice) return;
        const t = setTimeout(() => setNotice(null), 5000);
        return () => clearTimeout(t);
    }, [notice]);

    // Track the scroll viewport height for the virtual window
    useEffect(() => {
        const el = scrollRef.current;
        if (!el || typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(() => setViewportH(el.clientHeight));
        ro.observe(el);
        setViewportH(el.clientHeight);
        return () => ro.disconnect();
    }, []);

    /* ---- derived data ------------------------------------------------------- */

    const deferredSearch = useDeferredValue(search);

    const counts = useMemo(() => {
        let available = 0;
        for (const k of localKeys) if (k.isAvailable) available++;
        return { available, sold: localKeys.length - available, total: localKeys.length };
    }, [localKeys]);

    const filteredKeys = useMemo(() => {
        const q = deferredSearch.trim().toLowerCase();
        return localKeys.filter((k) => {
            if (filter === "available" && !k.isAvailable) return false;
            if (filter === "sold" && k.isAvailable) return false;
            return !q || k.code.toLowerCase().includes(q);
        });
    }, [localKeys, deferredSearch, filter]);

    // Only available keys can be deleted (the backend blocks sold/assigned ones)
    const selectableIds = useMemo(
        () => filteredKeys.filter((k) => k.isAvailable).map((k) => k._id),
        [filteredKeys]
    );

    const selectedInView = useMemo(
        () => selectableIds.reduce((n, id) => n + (selected.has(id) ? 1 : 0), 0),
        [selectableIds, selected]
    );

    const allSelected = selectableIds.length > 0 && selectedInView === selectableIds.length;
    const someSelected = selectedInView > 0 && !allSelected;

    useEffect(() => {
        if (headerCheckRef.current) headerCheckRef.current.indeterminate = someSelected;
    }, [someSelected]);

    // Jump back to the top whenever the visible list changes
    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        setScrollTop(0);
    }, [deferredSearch, filter]);

    /* ---- virtual window ----------------------------------------------------- */

    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
    const end = Math.min(
        filteredKeys.length,
        Math.ceil((scrollTop + viewportH) / ROW_HEIGHT) + OVERSCAN
    );
    const windowKeys = filteredKeys.slice(start, end);

    const onScroll = () => {
        if (rafRef.current) return;
        rafRef.current = requestAnimationFrame(() => {
            rafRef.current = 0;
            if (scrollRef.current) setScrollTop(scrollRef.current.scrollTop);
        });
    };

    /* ---- row handlers (stable identities) ----------------------------------- */

    const toggleSelect = useCallback((id) => {
        setSelected((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const toggleReveal = useCallback((id) => {
        setRevealed((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const handleCopy = useCallback(async (item) => {
        await copyText(item.code);
        setCopiedId(item._id);
        setTimeout(() => setCopiedId((cur) => (cur === item._id ? null : cur)), 1500);
    }, []);

    const startEdit = useCallback((id) => setEditingId(id), []);
    const cancelEdit = useCallback(() => setEditingId(null), []);

    const saveEdit = useCallback(async (id, draft) => {
        const code = draft.trim();
        const current = keysRef.current.find((k) => k._id === id);

        if (!code) {
            setNotice({ type: "error", message: "A game key cannot be empty." });
            return;
        }
        if (current && code === current.code) {
            setEditingId(null);
            return;
        }

        try {
            setSavingEdit(true);

            const data = await adminFetch(`/admin/game-keys/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ code }),
            });

            if (!data?.success) {
                throw new Error(data?.message || "Failed to update game key.");
            }

            setLocalKeys((prev) => prev.map((k) => (k._id === id ? data.data : k)));
            setEditingId(null);
            setNotice({ type: "success", message: "Key updated." });
        } catch (err) {
            console.error("Failed to update game key:", err);
            setNotice({ type: "error", message: err.message || "Failed to update game key." });
        } finally {
            setSavingEdit(false);
        }
    }, []);

    const askDelete = useCallback((id) => setConfirm({ ids: [id] }), []);

    /* ---- delete ------------------------------------------------------------- */

    const removeFromState = (idSet) => {
        const next = keysRef.current.filter((k) => !idSet.has(k._id));
        setLocalKeys(next);
        setSelected((prev) => {
            const copy = new Set(prev);
            idSet.forEach((id) => copy.delete(id));
            return copy;
        });
        onDeleteRef.current?.(next);
    };

    const executeDelete = async () => {
        if (!confirm || deleting) return;
        const { ids } = confirm;

        try {
            setDeleting(true);

            if (ids.length === 1) {
                const data = await adminFetch(`/admin/game-keys/${ids[0]}`, { method: "DELETE" });
                if (!data?.success) throw new Error(data?.message || "Delete failed.");

                removeFromState(new Set(ids));
                setNotice({ type: "success", message: "Key deleted." });
            } else {
                const data = await adminFetch("/admin/game-keys/bulk", {
                    method: "DELETE",
                    body: JSON.stringify({ ids }),
                });
                if (!data?.success) throw new Error(data?.message || "Failed to delete selected keys.");

                const deletedIds = new Set((data.deleted || []).map((item) => item.id));
                removeFromState(deletedIds);

                const blocked = data.blocked?.length || 0;
                setNotice({
                    type: blocked ? "error" : "success",
                    message: blocked
                        ? `${deletedIds.size} deleted. ${blocked} sold/assigned key(s) were not deleted.`
                        : `${deletedIds.size} key${deletedIds.size === 1 ? "" : "s"} deleted.`,
                });
            }

            setConfirm(null);
        } catch (err) {
            console.error("Delete error:", err);
            setNotice({ type: "error", message: err.message || "Delete failed." });
            setConfirm(null);
        } finally {
            setDeleting(false);
        }
    };

    /* ---- selection actions -------------------------------------------------- */

    const toggleSelectAll = () => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (allSelected) selectableIds.forEach((id) => next.delete(id));
            else selectableIds.forEach((id) => next.add(id));
            return next;
        });
    };

    const copySelected = async () => {
        const codes = keysRef.current.filter((k) => selected.has(k._id)).map((k) => k.code);
        await copyText(codes.join("\n"));
        setNotice({ type: "success", message: `Copied ${codes.length} key${codes.length === 1 ? "" : "s"}.` });
    };

    /* ---- render ------------------------------------------------------------- */

    const imageSrc = getStrapiMedia(product.image) || FALLBACK_IMAGE;
    const region = product.region || product.card_region;

    return (
        <div
            className="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(e) => e.target === e.currentTarget && !deleting && !confirm && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="view-keys-title"
                className="relative flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#161616] shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center gap-4 border-b border-white/10 px-5 py-4">
                    <Image
                        src={imageSrc}
                        alt=""
                        width={40}
                        height={54}
                        unoptimized={typeof imageSrc === "string" && imageSrc.startsWith("http")}
                        className="h-[54px] w-10 shrink-0 rounded-md object-cover"
                    />

                    <div className="min-w-0 flex-1">
                        <h2 id="view-keys-title" className="truncate text-base font-semibold text-white">
                            {product.title}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-gray-400">Activation keys</span>
                            {region && (
                                <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] uppercase text-blue-300">
                                    {region}
                                </span>
                            )}
                            {product.workPlatform && (
                                <span className="rounded-full bg-green-500/15 px-2 py-0.5 text-[11px] uppercase text-green-300">
                                    {product.workPlatform}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="hidden items-center gap-5 sm:flex">
                        {[
                            ["Available", counts.available, "text-green-400"],
                            ["Sold", counts.sold, "text-red-400"],
                            ["Total", counts.total, "text-white"],
                        ].map(([label, value, tone]) => (
                            <div key={label} className="text-center">
                                <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
                                <p className={`text-xl font-bold tabular-nums ${tone}`}>{value.toLocaleString()}</p>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/10 hover:text-white"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-3">
                    <div className="relative min-w-[200px] flex-1">
                        <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search keys…"
                            spellCheck={false}
                            className="w-full rounded-lg border border-white/10 bg-[#0f0f0f] py-2.5 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500"
                        />
                    </div>

                    <div className="flex rounded-lg border border-white/10 bg-[#0f0f0f] p-1">
                        {FILTERS.map((f) => (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => setFilter(f.id)}
                                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${filter === f.id ? "bg-indigo-600 text-white" : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                {f.label}{" "}
                                <span className="opacity-70">
                                    {f.id === "all" ? counts.total : f.id === "available" ? counts.available : counts.sold}
                                </span>
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => setRevealAll((v) => !v)}
                        className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/5"
                    >
                        {revealAll ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                        {revealAll ? "Hide all" : "Show all"}
                    </button>
                </div>

                {/* Selection bar */}
                {selected.size > 0 && (
                    <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-indigo-500/10 px-5 py-2.5">
                        <div className="flex items-center gap-4 text-sm">
                            <span className="font-medium text-white">{selected.size.toLocaleString()} selected</span>
                            <button
                                type="button"
                                onClick={() => setSelected(new Set())}
                                className="text-gray-400 transition hover:text-white"
                            >
                                Clear
                            </button>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={copySelected}
                                className="flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-white/15"
                            >
                                <FiCopy size={14} /> Copy
                            </button>
                            <button
                                type="button"
                                onClick={() => setConfirm({ ids: [...selected] })}
                                className="flex items-center gap-2 rounded-lg bg-red-500/15 px-3.5 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/25"
                            >
                                <FiTrash2 size={14} /> Delete
                            </button>
                        </div>
                    </div>
                )}

                {/* Notice */}
                {notice && (
                    <div
                        role="status"
                        className={`flex items-center gap-2 border-b px-5 py-2.5 text-sm ${notice.type === "success"
                                ? "border-green-500/20 bg-green-500/10 text-green-300"
                                : "border-red-500/20 bg-red-500/10 text-red-300"
                            }`}
                    >
                        {notice.type === "success" ? <FiCheckCircle /> : <FiAlertTriangle />}
                        <span className="flex-1">{notice.message}</span>
                        <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss">
                            <FiX size={14} />
                        </button>
                    </div>
                )}

                {/* Column header */}
                <div className="grid grid-cols-[24px_1fr_96px_auto] items-center gap-4 border-b border-white/10 bg-[#131313] px-5 py-2.5 text-[11px] uppercase tracking-wide text-gray-500">
                    <input
                        ref={headerCheckRef}
                        type="checkbox"
                        checked={allSelected}
                        disabled={selectableIds.length === 0}
                        onChange={toggleSelectAll}
                        aria-label="Select all available keys in view"
                        className="h-4 w-4 cursor-pointer accent-indigo-500 disabled:cursor-not-allowed disabled:opacity-30"
                    />
                    <span>Key</span>
                    <span>Status</span>
                    <span className="w-[132px] text-right">Actions</span>
                </div>

                {/* Virtualized list */}
                <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto">
                    {filteredKeys.length === 0 ? (
                        <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-gray-500">
                            {localKeys.length === 0 ? "No keys uploaded yet." : "No keys match your search."}
                        </div>
                    ) : (
                        <div style={{ height: filteredKeys.length * ROW_HEIGHT, position: "relative" }}>
                            {windowKeys.map((item, i) => (
                                <KeyRow
                                    key={item._id}
                                    item={item}
                                    index={start + i}
                                    selected={selected.has(item._id)}
                                    revealed={revealAll || revealed.has(item._id)}
                                    editing={editingId === item._id}
                                    saving={savingEdit && editingId === item._id}
                                    copied={copiedId === item._id}
                                    onToggleSelect={toggleSelect}
                                    onToggleReveal={toggleReveal}
                                    onCopy={handleCopy}
                                    onStartEdit={startEdit}
                                    onCancelEdit={cancelEdit}
                                    onSaveEdit={saveEdit}
                                    onAskDelete={askDelete}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-white/10 bg-[#131313] px-5 py-2.5 text-xs text-gray-500">
                    <span>
                        Showing {filteredKeys.length.toLocaleString()} of {counts.total.toLocaleString()} keys
                    </span>
                    <span className="hidden sm:inline">Sold keys are read-only</span>
                </div>

                {/* Delete confirmation (replaces window.confirm) */}
                {confirm && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 p-4">
                        <div
                            role="alertdialog"
                            aria-modal="true"
                            className="w-full max-w-sm rounded-xl border border-white/10 bg-[#1c1c1c] p-5 shadow-2xl"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/15 text-red-400">
                                <FiTrash2 size={18} />
                            </div>
                            <h3 className="mt-4 text-base font-semibold text-white">
                                Delete {confirm.ids.length === 1 ? "this key" : `${confirm.ids.length.toLocaleString()} keys`}?
                            </h3>
                            <p className="mt-1 text-sm text-gray-400">This action cannot be undone.</p>

                            <div className="mt-5 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setConfirm(null)}
                                    disabled={deleting}
                                    className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15 disabled:opacity-40"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={executeDelete}
                                    disabled={deleting}
                                    className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
                                >
                                    {deleting && <FiLoader className="animate-spin" />}
                                    {deleting ? "Deleting…" : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}