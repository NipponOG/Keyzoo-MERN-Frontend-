import { memo } from "react";
import Image from "next/image";
import { FiEdit2, FiUpload, FiEye, FiEyeOff, FiTrash2 } from "react-icons/fi";

/* Anything that does not depend on props is created once, outside the component. */

const FALLBACK_IMAGE = "https://ucarecdn.com/bf23af89-1cea-415c-8046-053a2b6fb0dd/";
const LOW_STOCK_LIMIT = 5;

const STOCK = {
    Healthy: { text: "text-green-400", badge: "bg-green-500/15 text-green-400", bar: "bg-green-500" },
    "Low Stock": { text: "text-yellow-400", badge: "bg-yellow-500/15 text-yellow-400", bar: "bg-yellow-500" },
    "Out of Stock": { text: "text-red-400", badge: "bg-red-500/15 text-red-400", bar: "bg-red-500" },
};

const nf = new Intl.NumberFormat("en-IN");

function getStockStatus(product, available) {
    if (product.stockStatus && STOCK[product.stockStatus]) return product.stockStatus;
    if (available === 0) return "Out of Stock";
    return available <= LOW_STOCK_LIMIT ? "Low Stock" : "Healthy";
}

const btn =
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400";

function Stat({ label, value, tone = "text-white" }) {
    return (
        <div className="rounded-xl bg-white/[0.03] px-4 py-3">
            <p className="text-xs text-gray-500">{label}</p>
            <p className={`mt-1 text-2xl font-bold tabular-nums ${tone}`}>{value}</p>
        </div>
    );
}

function Pill({ className, children }) {
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${className}`}>
            {children}
        </span>
    );
}

/**
 * Handlers receive the product, e.g. onEdit(product), onUpload(product).
 * Old-style handlers that ignore arguments keep working.
 * For the fastest lists, pass the same function to every row (not a new inline
 * arrow per row) so memo can skip rows that did not change.
 */
function ProductInventoryRow({ product, onUpload, onView, onEdit, onDelete, onToggleVisibility, selected = false, onSelect }) {
    const available = Math.max(0, Number(product.availableKeys) || 0);
    const sold = Math.max(0, Number(product.soldKeys) || 0);
    const total = Number(product.totalKeys) || available + sold;

    const stockStatus = getStockStatus(product, available);
    const stock = STOCK[stockStatus];
    const progress = total > 0 ? Math.min(100, Math.round((available / total) * 100)) : 0;

    const isLive = product.status === "published";
    const isAvailable = product.available === true;
    const tags = [product.region || product.card_region, product.workPlatform, product.item].filter(Boolean);

    return (
        // content-visibility: rows scrolled out of view skip layout and paint
        <article
            className={`rounded-2xl border bg-[#1b1b1b] p-4 transition-colors [contain-intrinsic-size:auto_220px] [content-visibility:auto] sm:p-5 ${
                selected ? "border-indigo-500/60 bg-indigo-500/[0.04]" : "border-[#2b2b2b] hover:border-[#3a3a3a]"
            }`}
        >
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center">
                {/* Product */}
                <div className="flex min-w-0 gap-4 xl:basis-[460px] xl:shrink-0">
                    <label className="flex shrink-0 cursor-pointer items-start pt-1">
                        <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => onSelect?.(product._id)}
                            aria-label={`Select ${product.title}`}
                            className="h-4 w-4 cursor-pointer accent-indigo-500"
                        />
                    </label>

                    <Image
                        src={product.image || FALLBACK_IMAGE}
                        alt=""
                        width={84}
                        height={112}
                        sizes="84px"
                        className="h-[112px] w-[84px] shrink-0 rounded-xl bg-white/5 object-cover"
                    />

                    <div className="flex min-w-0 flex-col justify-between">
                        <div>
                            <h2 className="line-clamp-2 text-base font-semibold leading-6 text-white">{product.title}</h2>

                            <div className="mt-2 flex flex-wrap gap-1.5">
                                <Pill className={isLive ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${isLive ? "bg-green-400" : "bg-red-400"}`} />
                                    {isLive ? "Live" : "Hidden"}
                                </Pill>
                                <Pill className={isAvailable ? "bg-emerald-500/15 text-emerald-400" : "bg-gray-500/15 text-gray-400"}>
                                    {isAvailable ? "Available" : "Unavailable"}
                                </Pill>
                            </div>

                            {tags.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {tags.map((tag, i) => (
                                        <span
                                            key={tag + i}
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] uppercase ${
                                                i === 0 ? "bg-blue-500/15 text-blue-400" : "bg-white/10 text-gray-300"
                                            }`}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <p className="mt-2 truncate font-mono text-[11px] text-gray-600" title={product._id}>
                            ID: {product._id}
                        </p>
                    </div>
                </div>

                {/* Stock */}
                <div className="min-w-0 flex-1">
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        <Stat label="Available" value={nf.format(available)} tone="text-green-400" />
                        <Stat label="Sold" value={nf.format(sold)} tone="text-sky-400" />
                        <Stat label="Uploaded" value={nf.format(total)} />
                        <div className="rounded-xl bg-white/[0.03] px-4 py-3">
                            <p className="text-xs text-gray-500">Status</p>
                            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase ${stock.badge}`}>
                                {stockStatus}
                            </span>
                        </div>
                    </div>

                    <div className="mt-4">
                        <div className="mb-1.5 flex justify-between text-xs text-gray-400">
                            <span>Stock health</span>
                            <span className={`font-medium ${stock.text}`}>{progress}%</span>
                        </div>
                        <div
                            className="h-2 overflow-hidden rounded-full bg-[#2b2b2b]"
                            role="progressbar"
                            aria-label="Stock health"
                            aria-valuenow={progress}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            {/* transform animates on the GPU; width would force a re-layout */}
                            <div
                                className={`h-full w-full origin-left rounded-full transition-transform duration-500 ${stock.bar}`}
                                style={{ transform: `scaleX(${progress / 100})` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 xl:w-[190px] xl:shrink-0 xl:grid-cols-1">
                    <button type="button" onClick={() => onUpload?.(product)} className={`${btn} bg-indigo-600 text-white hover:bg-indigo-500`}>
                        <FiUpload aria-hidden="true" /> Upload Keys
                    </button>
                    <button type="button" onClick={() => onView?.(product)} className={`${btn} bg-[#2b2b2b] text-gray-200 hover:bg-[#343434]`}>
                        <FiEye aria-hidden="true" /> View Keys
                    </button>
                    <button type="button" onClick={() => onEdit?.(product)} className={`${btn} bg-[#2b2b2b] text-gray-200 hover:bg-[#343434]`}>
                        <FiEdit2 aria-hidden="true" /> Edit Product
                    </button>
                    {/* The label says what the click will do, not the current state */}
                    <button
                        type="button"
                        onClick={() => onToggleVisibility?.(product)}
                        className={`${btn} ${
                            isLive ? "bg-yellow-500/15 text-yellow-400 hover:bg-yellow-500/25" : "bg-green-500/15 text-green-400 hover:bg-green-500/25"
                        }`}
                    >
                        {isLive ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                        {isLive ? "Hide" : "Publish"}
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete?.(product)}
                        className={`${btn} col-span-2 bg-red-500/15 text-red-400 hover:bg-red-500/25 xl:col-span-1`}
                    >
                        <FiTrash2 aria-hidden="true" /> Delete
                    </button>
                </div>
            </div>
        </article>
    );
}

export default memo(ProductInventoryRow);