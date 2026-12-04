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
    FiCheckCircle,
    FiFileText,
    FiLoader,
    FiTrash2,
    FiUpload,
    FiX,
} from "react-icons/fi";
import { getStrapiMedia } from "@/lib/getStrapiMedia";
import adminFetch from "@/lib/adminFetch";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                  */
/* -------------------------------------------------------------------------- */

// Backend JSON body limit is 1 MB, so large uploads are sent in batches.
const CHUNK_SIZE = 500;
const MAX_KEY_LENGTH = 200;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const PREVIEW_COUNT = 8;
const FALLBACK_IMAGE = "/keyzoo-fallback.png";
const EXISTS_PREFIX = "These game keys already exist:";

/* -------------------------------------------------------------------------- */
/*  Pure helpers (outside the component: no re-creation on every render)       */
/* -------------------------------------------------------------------------- */

// Single pass: dedupe, validate and count. Whitespace inside a key almost
// always means two keys were pasted on one line, so those are flagged.
function parseKeys(text) {
    const seen = new Set();
    const keys = [];
    const invalid = [];
    let total = 0;
    let duplicates = 0;

    for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim();
        if (!line) continue;

        total++;

        if (seen.has(line)) {
            duplicates++;
            continue;
        }
        seen.add(line);

        if (/\s/.test(line) || line.length > MAX_KEY_LENGTH) {
            invalid.push(line);
            continue;
        }

        keys.push(line);
    }

    return { keys, invalid, total, duplicates };
}

function chunk(array, size) {
    const out = [];
    for (let i = 0; i < array.length; i += size) {
        out.push(array.slice(i, i + size));
    }
    return out;
}

/* -------------------------------------------------------------------------- */
/*  Sub-components                                                             */
/* -------------------------------------------------------------------------- */

// Memoized so typing in the textarea never re-renders the product card.
const ProductCard = memo(function ProductCard({ product }) {
    const src = getStrapiMedia(product.image) || FALLBACK_IMAGE;
    const region = product.region || product.card_region;
    const isGiftCard = product.type === "gift-card";

    return (
        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <Image
                src={src}
                alt=""
                width={48}
                height={64}
                unoptimized={typeof src === "string" && src.startsWith("http")}
                className="h-16 w-12 shrink-0 rounded-md object-cover"
            />

            <div className="min-w-0 flex-1">
                <h3 className="line-clamp-1 text-sm font-semibold text-white">
                    {product.title}
                </h3>

                <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium uppercase text-indigo-300">
                        {isGiftCard ? "Gift card" : "Product"}
                    </span>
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

            <p className="hidden shrink-0 font-mono text-[11px] text-gray-500 sm:block">
                {String(product._id).slice(-8)}
            </p>
        </div>
    );
});

function Stat({ label, value, tone = "text-white" }) {
    return (
        <div className="px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-gray-500">{label}</p>
            <p className={`mt-1 text-xl font-bold tabular-nums ${tone}`}>
                {value.toLocaleString()}
            </p>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Modal                                                                      */
/* -------------------------------------------------------------------------- */

export default function UploadKeysModal({ product, onClose, onUpload }) {
    const [text, setText] = useState("");
    const [dragging, setDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState({ done: 0, total: 0 });
    const [feedback, setFeedback] = useState(null); // { type: "error" | "success", message, existing? }

    const fileInputRef = useRef(null);
    const textareaRef = useRef(null);

    /*
     * Parsing 10k+ lines on every keystroke would make the textarea lag.
     * The deferred value lets React keep typing responsive and update the
     * stats a moment later.
     */
    const deferredText = useDeferredValue(text);
    const parsed = useMemo(() => parseKeys(deferredText), [deferredText]);
    const isStale = deferredText !== text;

    const canUpload = parsed.keys.length > 0 && !uploading && !isStale;

    /* ---- lifecycle ---------------------------------------------------------- */

    // Lock background scroll while the modal is open
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        textareaRef.current?.focus();

        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    const requestClose = useCallback(() => {
        if (!uploading) onClose();
    }, [uploading, onClose]);

    /* ---- files -------------------------------------------------------------- */

    const readFiles = useCallback(async (fileList) => {
        const files = Array.from(fileList || []);
        if (!files.length) return;

        const accepted = [];
        const rejected = [];

        for (const file of files) {
            const okType = /\.(txt|csv)$/i.test(file.name);
            const okSize = file.size <= MAX_FILE_BYTES;
            (okType && okSize ? accepted : rejected).push(file.name);
        }

        try {
            // file.text() is faster than FileReader and runs in parallel
            const contents = await Promise.all(
                files
                    .filter((f) => accepted.includes(f.name))
                    .map((f) => f.text())
            );

            if (contents.length) {
                setText((prev) =>
                    [prev.trim(), ...contents].filter(Boolean).join("\n")
                );
            }

            setFeedback(
                rejected.length
                    ? {
                        type: "error",
                        message: `Skipped ${rejected.join(", ")} — only .txt/.csv files up to 5 MB are allowed.`,
                    }
                    : null
            );
        } catch {
            setFeedback({ type: "error", message: "Could not read the selected file." });
        }
    }, []);

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        readFiles(e.dataTransfer.files);
    };

    /* ---- upload ------------------------------------------------------------- */

    const handleUpload = useCallback(async () => {
        if (uploading) return;

        // Parse the live text (not the deferred copy) so nothing stale is sent
        const { keys } = parseKeys(text);
        if (!keys.length) return;

        const idField = product.type === "gift-card" ? "giftCardId" : "productId";
        const batches = chunk(keys, CHUNK_SIZE);

        setUploading(true);
        setFeedback(null);
        setProgress({ done: 0, total: keys.length });

        const savedRecords = [];
        let uploadedCount = 0;

        try {
            for (const batch of batches) {
                const data = await adminFetch("/admin/game-keys", {
                    method: "POST",
                    body: JSON.stringify({ [idField]: product._id, keys: batch }),
                });

                if (!data?.success) {
                    throw new Error(data?.message || "Upload failed");
                }

                savedRecords.push(...(data.data || []));
                uploadedCount += batch.length;
                setProgress({ done: uploadedCount, total: keys.length });
            }

            onUpload?.(savedRecords);
            setText("");
            setFeedback({
                type: "success",
                message: `${uploadedCount.toLocaleString()} key${uploadedCount === 1 ? "" : "s"} uploaded successfully.`,
            });
        } catch (err) {
            console.error("Failed to upload game keys:", err);

            // Earlier batches are already saved. Keep only what is left in the
            // box so the admin can fix the problem and press Upload again.
            if (uploadedCount > 0) {
                const uploaded = new Set(keys.slice(0, uploadedCount));
                setText(
                    text
                        .split(/\r?\n/)
                        .filter((line) => !uploaded.has(line.trim()))
                        .join("\n")
                );
                onUpload?.(savedRecords);
            }

            const message = err?.message || "Failed to upload game keys";
            const existing = message.startsWith(EXISTS_PREFIX)
                ? message
                    .slice(EXISTS_PREFIX.length)
                    .split(",")
                    .map((code) => code.trim())
                    .filter(Boolean)
                : null;

            setFeedback({
                type: "error",
                message:
                    uploadedCount > 0
                        ? `${uploadedCount.toLocaleString()} of ${keys.length.toLocaleString()} keys were saved before an error occurred.`
                        : existing
                            ? `${existing.length} key${existing.length === 1 ? " already exists" : "s already exist"} in the database. Nothing was uploaded.`
                            : message,
                existing,
                detail: uploadedCount > 0 && !existing ? message : null,
            });
        } finally {
            setUploading(false);
        }
    }, [text, uploading, product, onUpload]);

    // Remove keys the server said already exist, so the rest can be uploaded
    const removeExisting = () => {
        const existing = new Set(feedback?.existing || []);
        setText(
            text
                .split(/\r?\n/)
                .filter((line) => !existing.has(line.trim()))
                .join("\n")
        );
        setFeedback(null);
    };

    /* ---- keyboard ----------------------------------------------------------- */

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape") requestClose();
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && canUpload) {
                e.preventDefault();
                handleUpload();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [requestClose, canUpload, handleUpload]);

    /* ---- render ------------------------------------------------------------- */

    const percent = progress.total
        ? Math.round((progress.done / progress.total) * 100)
        : 0;

    return (
        <div
            className="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(e) => e.target === e.currentTarget && requestClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="upload-keys-title"
                className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#161616] shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
                    <div>
                        <h2 id="upload-keys-title" className="text-lg font-semibold text-white">
                            Upload keys
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-400">
                            One key per line. Duplicates and malformed lines are removed automatically.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={requestClose}
                        disabled={uploading}
                        aria-label="Close"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                    <ProductCard product={product} />

                    {/* Drop zone */}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt,.csv"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                            readFiles(e.target.files);
                            e.target.value = ""; // allow re-selecting the same file
                        }}
                    />

                    <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={handleDrop}
                        className={`flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed px-4 py-4 text-sm transition disabled:opacity-50 ${dragging
                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-200"
                            : "border-white/10 bg-white/[0.02] text-gray-400 hover:border-indigo-400/60 hover:text-gray-200"
                            }`}
                    >
                        <FiFileText size={20} className="text-indigo-400" />
                        <span>
                            Drop <span className="font-medium text-white">.txt</span> or{" "}
                            <span className="font-medium text-white">.csv</span> files here, or click to browse
                        </span>
                    </button>

                    {/* Textarea */}
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="keys-textarea" className="text-sm font-medium text-gray-300">
                                Keys
                            </label>

                            {text && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setText("");
                                        setFeedback(null);
                                    }}
                                    disabled={uploading}
                                    className="flex items-center gap-1.5 text-xs text-gray-500 transition hover:text-red-400 disabled:opacity-40"
                                >
                                    <FiTrash2 size={12} />
                                    Clear
                                </button>
                            )}
                        </div>

                        <textarea
                            id="keys-textarea"
                            ref={textareaRef}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            disabled={uploading}
                            spellCheck={false}
                            autoComplete="off"
                            placeholder={"AAAAA-BBBBB-CCCCC-DDDDD\nEEEEE-FFFFF-GGGGG-HHHHH"}
                            className="h-48 w-full resize-y rounded-xl border border-white/10 bg-[#0f0f0f] p-3.5 font-mono text-sm leading-6 text-white outline-none transition placeholder:text-gray-600 focus:border-indigo-500 disabled:opacity-60"
                        />
                    </div>

                    {/* Preview */}
                    {parsed.keys.length > 0 && (
                        <div className="rounded-xl border border-white/10 bg-[#0f0f0f] p-3">
                            <p className="mb-2 text-xs uppercase tracking-wide text-gray-500">Preview</p>

                            <div className="space-y-1">
                                {parsed.keys.slice(0, PREVIEW_COUNT).map((key) => (
                                    <div
                                        key={key}
                                        className="truncate rounded bg-white/[0.04] px-2.5 py-1.5 font-mono text-xs text-green-400"
                                    >
                                        {key}
                                    </div>
                                ))}
                            </div>

                            {parsed.keys.length > PREVIEW_COUNT && (
                                <p className="mt-2 text-center text-xs text-gray-500">
                                    + {(parsed.keys.length - PREVIEW_COUNT).toLocaleString()} more
                                </p>
                            )}
                        </div>
                    )}

                    {/* Malformed lines */}
                    {parsed.invalid.length > 0 && (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-3">
                            <p className="flex items-center gap-2 text-sm font-medium text-red-300">
                                <FiAlertTriangle />
                                {parsed.invalid.length.toLocaleString()} line
                                {parsed.invalid.length === 1 ? "" : "s"} will be skipped
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                                These contain spaces (often two keys on one line) or are over {MAX_KEY_LENGTH} characters.
                            </p>
                            <div className="mt-2 max-h-24 space-y-1 overflow-y-auto">
                                {parsed.invalid.slice(0, 5).map((line, i) => (
                                    <div key={i} className="truncate rounded bg-black/30 px-2 py-1 font-mono text-xs text-red-300">
                                        {line}
                                    </div>
                                ))}
                                {parsed.invalid.length > 5 && (
                                    <p className="text-xs text-gray-500">
                                        + {parsed.invalid.length - 5} more
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Feedback */}
                    {feedback && (
                        <div
                            role="status"
                            className={`rounded-xl border p-3 text-sm ${feedback.type === "success"
                                ? "border-green-500/30 bg-green-500/10 text-green-300"
                                : "border-red-500/30 bg-red-500/10 text-red-300"
                                }`}
                        >
                            <p className="flex items-start gap-2">
                                {feedback.type === "success" ? (
                                    <FiCheckCircle className="mt-0.5 shrink-0" />
                                ) : (
                                    <FiAlertTriangle className="mt-0.5 shrink-0" />
                                )}
                                <span>{feedback.message}</span>
                            </p>

                            {feedback.detail && (
                                <p className="mt-2 break-words text-xs text-red-200/80">{feedback.detail}</p>
                            )}

                            {feedback.existing?.length > 0 && (
                                <>
                                    <div className="mt-2 max-h-20 overflow-y-auto break-all rounded bg-black/30 p-2 font-mono text-xs text-red-200/80">
                                        {feedback.existing.slice(0, 20).join(", ")}
                                        {feedback.existing.length > 20 && ` … +${feedback.existing.length - 20} more`}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={removeExisting}
                                        className="mt-2 rounded-md bg-red-500/20 px-3 py-1.5 text-xs font-medium text-red-100 transition hover:bg-red-500/30"
                                    >
                                        Remove these from my list
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="border-t border-white/10 bg-[#131313]">
                    <div className="grid grid-cols-4 divide-x divide-white/10 border-b border-white/10">
                        <Stat label="Lines" value={parsed.total} />
                        <Stat label="Valid" value={parsed.keys.length} tone="text-green-400" />
                        <Stat label="Duplicate" value={parsed.duplicates} tone="text-yellow-400" />
                        <Stat label="Skipped" value={parsed.invalid.length} tone="text-red-400" />
                    </div>

                    {uploading && (
                        <div className="h-1 w-full bg-white/10">
                            <div
                                className="h-full bg-indigo-500 transition-all duration-300"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-3 px-5 py-4">
                        <p className="hidden text-xs text-gray-500 sm:block">
                            {uploading
                                ? `Uploading ${progress.done.toLocaleString()} / ${progress.total.toLocaleString()}…`
                                : "Ctrl/⌘ + Enter to upload"}
                        </p>

                        <div className="ml-auto flex gap-3">
                            <button
                                type="button"
                                onClick={requestClose}
                                disabled={uploading}
                                className="rounded-lg bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/15 disabled:opacity-40"
                            >
                                {feedback?.type === "success" ? "Done" : "Cancel"}
                            </button>

                            <button
                                type="button"
                                onClick={handleUpload}
                                disabled={!canUpload}
                                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {uploading ? (
                                    <FiLoader className="animate-spin" />
                                ) : (
                                    <FiUpload />
                                )}
                                {uploading
                                    ? `${percent}%`
                                    : `Upload ${parsed.keys.length.toLocaleString()} key${parsed.keys.length === 1 ? "" : "s"}`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}