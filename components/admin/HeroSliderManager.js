import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import adminFetch from "@/lib/adminFetch";
import { formatPrice } from "@/lib/useHeroSliders";

/* ────────────────────────────────────────────────────────────
   Constants & helpers
   ──────────────────────────────────────────────────────────── */

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // same limit as the backend upload middleware

const EMPTY_FORM = {
    title: "",
    tag: "",
    text: "",
    image: "",
    sideImage: "",
    link: "",
    price: "",
    oldPrice: "",
    currency: "INR",
    status: "draft",
    sortOrder: "0",
};

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70";
const inputClass = (invalid) =>
    `w-full rounded-xl border bg-[#202020] px-4 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/60 ${invalid ? "border-red-500/50" : "border-white/10"}`;
const BTN = `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;
const BTN_PRIMARY = `${BTN} bg-indigo-500 text-white hover:bg-indigo-600`;
const BTN_GHOST = `${BTN} border border-white/10 text-gray-300 hover:bg-white/5`;
const ICON_BTN = `inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 ${FOCUS}`;

const ICONS = {
    up: "M6 15l6-6 6 6",
    down: "M6 9l6 6 6-6",
    plus: "M12 5v14M5 12h14",
    close: "M6 6l12 12M18 6L6 18",
    edit: "M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
    upload: "M12 16V4M7 9l5-5 5 5M4 20h16",
};

const Icon = ({ name, size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={ICONS[name]} />
    </svg>
);

/** Ask Cloudinary for a small, modern-format copy instead of the full-size original. */
const thumb = (url, width) =>
    url && url.includes("res.cloudinary.com") && url.includes("/upload/") && !url.includes("/upload/f_auto")
        ? url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`)
        : url;

const byOrder = (list) => [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

const toNumber = (value) => (String(value).trim() === "" ? null : Number(value));
const numberOrNull = (value) => {
    const n = toNumber(value);
    return Number.isFinite(n) ? n : null;
};

const fromBanner = (b) => ({
    title: b.title || "",
    tag: b.tag || "",
    text: b.text || "",
    image: b.image || "",
    sideImage: b.sideImage || "",
    link: b.link || "",
    price: b.price == null ? "" : String(b.price),
    oldPrice: b.oldPrice == null ? "" : String(b.oldPrice),
    currency: b.currency || "INR",
    status: b.status || "draft",
    sortOrder: String(b.sortOrder ?? 0),
});

function validate(form) {
    const errors = {};

    if (!form.title.trim()) errors.title = "Add a title.";
    if (!form.image.trim()) errors.image = "Add a main banner image.";

    const link = form.link.trim();
    if (link && !/^(\/|#|https?:\/\/)/.test(link)) {
        errors.link = "Start with / for a page on your site, or https:// for another site.";
    }

    for (const field of ["price", "oldPrice"]) {
        const n = toNumber(form[field]);
        if (n !== null && (!Number.isFinite(n) || n < 0)) errors[field] = "Enter a number, 0 or higher.";
    }

    const order = Number(form.sortOrder);
    if (!Number.isInteger(order) || order < 0) errors.sortOrder = "Enter a whole number, 0 or higher.";

    return errors;
}

const toPayload = (form) => ({
    title: form.title.trim(),
    tag: form.tag.trim(),
    text: form.text.trim(),
    image: form.image.trim(),
    sideImage: form.sideImage.trim() || null,
    link: form.link.trim() || null,
    price: numberOrNull(form.price),
    oldPrice: numberOrNull(form.oldPrice),
    currency: form.currency.trim() || "INR",
    status: form.status,
    sortOrder: Math.trunc(Number(form.sortOrder)) || 0,
});

/* ────────────────────────────────────────────────────────────
   Image upload (resize in the browser first, then send with progress)
   ──────────────────────────────────────────────────────────── */

/** Downscale big photos before upload. Much faster on slow connections. */
async function shrinkImage(file, maxWidth) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 300 * 1024) return file;

    try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, maxWidth / bitmap.width);
        const width = Math.round(bitmap.width * scale);
        const height = Math.round(bitmap.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
        bitmap.close?.();

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.88));
        if (!blob || blob.size >= file.size) return file;

        return new File([blob], `${file.name.replace(/\.\w+$/, "")}.webp`, { type: "image/webp" });
    } catch {
        return file;
    }
}

function uploadImage(file, onProgress) {
    return new Promise((resolve, reject) => {
        const token = sessionStorage.getItem("admin_jwt");

        if (!token) {
            window.location.href = "/admin/login";
            reject(new Error("Your session expired. Sign in again."));
            return;
        }

        const body = new FormData();
        body.append("image", file);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${process.env.NEXT_PUBLIC_API_URL}/admin/media/upload`);
        xhr.setRequestHeader("Authorization", `Bearer ${token}`);

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => {
            let data = null;
            try {
                data = JSON.parse(xhr.responseText);
            } catch {
                /* non-JSON response */
            }
            const url = data?.data?.url;
            if (xhr.status >= 200 && xhr.status < 300 && url) resolve(url);
            else reject(new Error(data?.message || "Image upload failed."));
        };
        xhr.onerror = () => reject(new Error("Network error while uploading."));
        xhr.send(body);
    });
}

/* ────────────────────────────────────────────────────────────
   Small building blocks
   ──────────────────────────────────────────────────────────── */

function SafeImg({ src, alt = "", className = "", ...rest }) {
    const [failedSrc, setFailedSrc] = useState(null);

    if (!src || failedSrc === src) {
        return (
            <div className={`flex items-center justify-center bg-[#202020] px-1 text-center text-[10px] text-gray-600 ${className}`}>
                {src ? "Can't load" : "No image"}
            </div>
        );
    }

    return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" onError={() => setFailedSrc(src)} {...rest} />;
}

function Field({ label, hint, error, children }) {
    return (
        <label className="block" data-invalid={error ? "true" : undefined}>
            <span className="mb-1.5 block text-sm font-medium text-gray-300">{label}</span>
            {children}
            {error ? (
                <span role="alert" className="mt-1.5 block text-xs text-red-400">{error}</span>
            ) : hint ? (
                <span className="mt-1.5 block text-xs text-gray-500">{hint}</span>
            ) : null}
        </label>
    );
}

const ImageField = memo(function ImageField({ name, label, hint, value, onChange, onBusyChange, aspect, maxWidth, error }) {
    const inputRef = useRef(null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState(0);
    const [dragging, setDragging] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [showUrl, setShowUrl] = useState(false);

    const upload = useCallback(
        async (file) => {
            if (!file) return;
            if (!file.type.startsWith("image/")) {
                setUploadError("Choose an image file.");
                return;
            }

            setUploadError("");
            setProgress(0);
            setBusy(true);
            onBusyChange(name, true);

            try {
                const ready = await shrinkImage(file, maxWidth);
                if (ready.size > MAX_UPLOAD_BYTES) throw new Error("Image is larger than 10 MB.");
                onChange(await uploadImage(ready, setProgress));
            } catch (err) {
                setUploadError(err?.message || "Image upload failed.");
            } finally {
                setBusy(false);
                onBusyChange(name, false);
            }
        },
        [maxWidth, name, onBusyChange, onChange]
    );

    const shownError = error || uploadError;

    return (
        <div data-invalid={error ? "true" : undefined}>
            <span className="mb-1.5 block text-sm font-medium text-gray-300">{label}</span>

            <div
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    upload(e.dataTransfer.files?.[0]);
                }}
                className={`relative overflow-hidden rounded-xl border bg-[#202020] ${aspect} ${dragging
                    ? "border-indigo-400 bg-indigo-500/10"
                    : error
                        ? "border-red-500/50"
                        : value
                            ? "border-white/10"
                            : "border-dashed border-white/20"
                    }`}
            >
                {value ? (
                    <SafeImg src={thumb(value, maxWidth > 1500 ? 900 : 420)} className="h-full w-full object-cover" />
                ) : (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => inputRef.current?.click()}
                        className={`flex h-full w-full flex-col items-center justify-center gap-2 px-3 text-center text-sm text-gray-400 transition hover:text-gray-200 ${FOCUS}`}
                    >
                        <Icon name="upload" size={20} />
                        <span>
                            Drop an image or <span className="text-indigo-400">browse</span>
                        </span>
                    </button>
                )}

                {busy && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/75 text-sm text-white">
                        Uploading {progress}%
                        <div className="h-1 w-2/3 overflow-hidden rounded bg-white/20">
                            <div className="h-full bg-indigo-400" style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                )}
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                    upload(e.target.files?.[0]);
                    e.target.value = "";
                }}
            />

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                {value && (
                    <>
                        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className={`rounded text-indigo-400 hover:text-indigo-300 disabled:opacity-50 ${FOCUS}`}>
                            Replace
                        </button>
                        <button type="button" disabled={busy} onClick={() => onChange("")} className={`rounded text-gray-400 hover:text-white disabled:opacity-50 ${FOCUS}`}>
                            Remove
                        </button>
                    </>
                )}
                <button type="button" onClick={() => setShowUrl((s) => !s)} aria-expanded={showUrl} className={`rounded text-gray-400 hover:text-white ${FOCUS}`}>
                    {showUrl ? "Hide URL" : "Use a URL instead"}
                </button>
            </div>

            {showUrl && (
                <input
                    type="url"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    aria-label={`${label} URL`}
                    className={`mt-2 ${inputClass(false)}`}
                />
            )}

            {shownError ? (
                <p role="alert" className="mt-1.5 text-xs text-red-400">{shownError}</p>
            ) : (
                hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>
            )}
        </div>
    );
});

/** Mirrors the storefront carousel: main card plus one side card. */
const StorefrontPreview = memo(function StorefrontPreview({ image, sideImage, title, tag, text, price, oldPrice }) {
    return (
        <div>
            <div className="flex items-stretch gap-2 rounded-xl bg-[#0f0f0f] p-3">
                <div className="relative aspect-[2.2/1] min-w-0 flex-[3.5] overflow-hidden rounded-lg bg-[#202020]">
                    <SafeImg src={thumb(image, 1000)} className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                        {tag && <span className="mb-1.5 inline-block rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">{tag}</span>}
                        <p className="truncate text-lg font-extrabold leading-tight text-white sm:text-2xl">{title || "Banner title"}</p>
                        {text && <p className="mt-0.5 line-clamp-1 text-xs text-gray-300">{text}</p>}
                        <div className="mt-2 flex items-center gap-2">
                            <span className="rounded-md bg-indigo-500 px-3 py-1 text-xs font-semibold text-white">Buy now</span>
                            {price && (
                                <span className="text-xs font-semibold text-white">
                                    {price}
                                    {oldPrice && <s className="ml-1.5 font-normal text-gray-400">{oldPrice}</s>}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="relative min-w-0 flex-1 overflow-hidden rounded-lg bg-[#202020]">
                    <SafeImg src={thumb(sideImage || image, 400)} className="absolute inset-0 h-full w-full object-cover" />
                    {!sideImage && (
                        <p className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent p-2 text-[10px] font-bold text-white">
                            {title}
                        </p>
                    )}
                </div>
            </div>

            <p className="mt-2 text-xs text-gray-500">
                {sideImage
                    ? "Left: the main banner. Right: your side image, shown beside it."
                    : "No side image yet. The main image is cropped to fit the side cards."}
            </p>
        </div>
    );
});

/* ────────────────────────────────────────────────────────────
   Editor modal (owns its own form state, so typing never re-renders the list)
   ──────────────────────────────────────────────────────────── */

function SliderEditor({ banner, defaultOrder, onSave, onClose }) {
    const [form, setForm] = useState(() =>
        banner ? fromBanner(banner) : { ...EMPTY_FORM, sortOrder: String(defaultOrder) }
    );
    const initialRef = useRef(form);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [discarding, setDiscarding] = useState(false);
    const [uploads, setUploads] = useState({});
    const dialogRef = useRef(null);

    const dirty = Object.keys(form).some((key) => form[key] !== initialRef.current[key]);
    const uploading = Object.values(uploads).some(Boolean);

    const requestClose = () => (dirty && !saving ? setDiscarding(true) : onClose());
    const closeRef = useRef(requestClose);
    closeRef.current = requestClose;

    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const onKey = (e) => e.key === "Escape" && closeRef.current();
        window.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener("keydown", onKey);
        };
    }, []);

    const setField = useCallback((name, value) => setForm((prev) => ({ ...prev, [name]: value })), []);
    const setImage = useCallback((v) => setField("image", v), [setField]);
    const setSideImage = useCallback((v) => setField("sideImage", v), [setField]);
    const setUploadBusy = useCallback((key, on) => setUploads((prev) => ({ ...prev, [key]: on })), []);

    const change = (e) => {
        const { name, value } = e.target;
        setField(name, value);
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    };

    useEffect(() => {
        if (errors.image && form.image) setErrors((prev) => ({ ...prev, image: undefined }));
    }, [errors.image, form.image]);

    const price = numberOrNull(form.price);
    const oldPrice = numberOrNull(form.oldPrice);
    const hasDiscount = price !== null && oldPrice !== null && oldPrice > price;
    const discountPercent = hasDiscount ? Math.round((1 - price / oldPrice) * 100) : null;
    const priceMismatch = price !== null && oldPrice !== null && oldPrice <= price;

    const submit = async (e) => {
        e.preventDefault();

        const found = validate(form);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() =>
                dialogRef.current?.querySelector("[data-invalid='true']")?.scrollIntoView({ block: "center", behavior: "smooth" })
            );
            return;
        }

        setSaving(true);
        setSaveError("");

        try {
            await onSave(toPayload(form), banner?._id);
        } catch (err) {
            setSaveError(err?.message || "Couldn't save the banner. Try again.");
            setSaving(false);
        }
    };

    const hasErrors = Object.values(errors).some(Boolean);

    return (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4">
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="hero-editor-title"
                tabIndex={-1}
                className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#181818] shadow-2xl outline-none sm:rounded-2xl"
            >
                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                    <div>
                        <h2 id="hero-editor-title" className="text-lg font-semibold text-white">
                            {banner ? "Edit banner" : "Add banner"}
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-500">The preview updates as you type.</p>
                    </div>
                    <button type="button" onClick={requestClose} aria-label="Close" className={ICON_BTN}>
                        <Icon name="close" />
                    </button>
                </div>

                <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
                    <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-6 py-5">
                        <StorefrontPreview
                            image={form.image}
                            sideImage={form.sideImage}
                            title={form.title}
                            tag={form.tag}
                            text={form.text}
                            price={formatPrice(price, form.currency)}
                            oldPrice={hasDiscount ? formatPrice(oldPrice, form.currency) : ""}
                        />

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">Images</h3>
                            <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
                                <ImageField
                                    name="image"
                                    label="Main banner"
                                    hint="Wide, about 2.2:1. For example 1900 × 870."
                                    value={form.image}
                                    onChange={setImage}
                                    onBusyChange={setUploadBusy}
                                    aspect="aspect-[2.2/1]"
                                    maxWidth={2400}
                                    error={errors.image}
                                />
                                <ImageField
                                    name="sideImage"
                                    label="Side image (optional)"
                                    hint="Tall, about 2:3. For example 600 × 900."
                                    value={form.sideImage}
                                    onChange={setSideImage}
                                    onBusyChange={setUploadBusy}
                                    aspect="aspect-[2/3]"
                                    maxWidth={1200}
                                />
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">Details</h3>
                            <div className="space-y-4">
                                <Field label="Title" error={errors.title}>
                                    <input name="title" value={form.title} onChange={change} placeholder="Grand Theft Auto V" className={inputClass(errors.title)} />
                                </Field>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Tag" hint="A short label above the title, like Bestseller.">
                                        <input name="tag" value={form.tag} onChange={change} placeholder="Bestseller" className={inputClass(false)} />
                                    </Field>
                                    <Field label="Link" hint="Where the Buy now button goes." error={errors.link}>
                                        <input name="link" value={form.link} onChange={change} placeholder="/products/gta-v" className={inputClass(errors.link)} />
                                    </Field>
                                </div>

                                <Field label="Description">
                                    <textarea name="text" value={form.text} onChange={change} rows={2} placeholder="Experience the ultimate open-world adventure." className={inputClass(false)} />
                                </Field>
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">Pricing</h3>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <Field label="Price" error={errors.price}>
                                    <input type="number" name="price" value={form.price} onChange={change} min="0" step="any" placeholder="799" className={inputClass(errors.price)} />
                                </Field>
                                <Field label="Old price" error={errors.oldPrice}>
                                    <input type="number" name="oldPrice" value={form.oldPrice} onChange={change} min="0" step="any" placeholder="1499" className={inputClass(errors.oldPrice)} />
                                </Field>
                                <Field label="Currency">
                                    <select name="currency" value={form.currency} onChange={change} className={inputClass(false)}>
                                        <option value="INR">INR (₹)</option>
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                    </select>
                                </Field>
                            </div>
                            {discountPercent !== null && <p className="mt-2 text-xs text-emerald-400">Shows as {discountPercent}% off.</p>}
                            {priceMismatch && <p className="mt-2 text-xs text-amber-400">The old price should be higher than the price, or it won't be shown.</p>}
                        </section>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">Publishing</h3>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <span className="mb-1.5 block text-sm font-medium text-gray-300">Status</span>
                                    <div role="radiogroup" aria-label="Status" className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#202020] p-1">
                                        {[
                                            ["draft", "Draft"],
                                            ["published", "Published"],
                                        ].map(([value, text]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                role="radio"
                                                aria-checked={form.status === value}
                                                onClick={() => setField("status", value)}
                                                className={`rounded-lg py-2 text-sm font-medium transition ${FOCUS} ${form.status === value
                                                    ? value === "published"
                                                        ? "bg-emerald-500/15 text-emerald-300"
                                                        : "bg-white/10 text-white"
                                                    : "text-gray-500 hover:text-gray-300"
                                                    }`}
                                            >
                                                {text}
                                            </button>
                                        ))}
                                    </div>
                                    <span className="mt-1.5 block text-xs text-gray-500">Only published banners appear on the homepage.</span>
                                </div>

                                <Field label="Position" hint="Lower numbers come first." error={errors.sortOrder}>
                                    <input type="number" name="sortOrder" value={form.sortOrder} onChange={change} min="0" step="1" className={inputClass(errors.sortOrder)} />
                                </Field>
                            </div>
                        </section>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
                        {discarding ? (
                            <>
                                <p className="text-sm text-gray-300">Discard your changes?</p>
                                <div className="flex gap-2">
                                    <button type="button" onClick={() => setDiscarding(false)} className={BTN_GHOST}>Keep editing</button>
                                    <button type="button" onClick={onClose} className={`${BTN} bg-red-500/90 text-white hover:bg-red-500`}>Discard</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p role="alert" className="min-w-0 text-sm text-red-400">
                                    {saveError || (hasErrors ? "Fix the highlighted fields to continue." : "")}
                                </p>
                                <div className="ml-auto flex gap-2">
                                    <button type="button" disabled={saving} onClick={requestClose} className={BTN_GHOST}>Cancel</button>
                                    <button type="submit" disabled={saving || uploading} className={BTN_PRIMARY}>
                                        {saving ? "Saving…" : uploading ? "Uploading…" : banner ? "Save changes" : "Add banner"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ────────────────────────────────────────────────────────────
   List row (memoized: only re-renders when its own banner changes)
   ──────────────────────────────────────────────────────────── */

const SliderRow = memo(function SliderRow({ banner, index, last, canReorder, pending, onMove, onToggle, onEdit, onDelete }) {
    const published = banner.status === "published";
    const price = formatPrice(banner.price, banner.currency);
    const oldPrice =
        typeof banner.price === "number" && banner.oldPrice > banner.price ? formatPrice(banner.oldPrice, banner.currency) : "";

    return (
        <li className={`flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#181818] p-3 transition-opacity sm:flex-row sm:items-center ${pending ? "opacity-60" : ""}`}>
            {canReorder && (
                <div className="flex shrink-0 items-center gap-1 sm:flex-col sm:gap-0">
                    <button type="button" disabled={pending || index === 0} onClick={() => onMove(banner._id, -1)} aria-label={`Move ${banner.title} up`} className={ICON_BTN}>
                        <Icon name="up" />
                    </button>
                    <span className="w-5 text-center text-xs tabular-nums text-gray-500">{index + 1}</span>
                    <button type="button" disabled={pending || last} onClick={() => onMove(banner._id, 1)} aria-label={`Move ${banner.title} down`} className={ICON_BTN}>
                        <Icon name="down" />
                    </button>
                </div>
            )}

            <div className="flex shrink-0 items-stretch gap-1.5">
                <SafeImg src={thumb(banner.image, 320)} alt="" className="h-16 w-[140px] rounded-lg object-cover" />
                {banner.sideImage ? (
                    <SafeImg src={thumb(banner.sideImage, 120)} alt="" className="h-16 w-11 rounded-lg object-cover" />
                ) : (
                    <div className="h-16 w-11 rounded-lg border border-dashed border-white/10" title="No side image" />
                )}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-medium text-white">{banner.title}</h3>
                    {banner.tag && <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300">{banner.tag}</span>}
                </div>

                {price && (
                    <p className="mt-1 text-sm text-gray-300">
                        {price}
                        {oldPrice && <span className="ml-2 text-xs text-gray-500 line-through">{oldPrice}</span>}
                    </p>
                )}

                {banner.link && <p className="mt-0.5 truncate text-xs text-gray-600">{banner.link}</p>}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                    type="button"
                    role="switch"
                    aria-checked={published}
                    aria-label={`${published ? "Unpublish" : "Publish"} ${banner.title}`}
                    disabled={pending}
                    onClick={() => onToggle(banner)}
                    className={`inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-xs font-medium transition disabled:opacity-50 ${FOCUS} ${published ? "bg-emerald-500/10 text-emerald-400" : "bg-white/5 text-gray-400"}`}
                >
                    <span className={`h-5 w-9 rounded-full p-0.5 transition-colors ${published ? "bg-emerald-500" : "bg-gray-600"}`}>
                        <span className={`block h-4 w-4 rounded-full bg-white transition-transform ${published ? "translate-x-4" : ""}`} />
                    </span>
                    {published ? "Published" : "Draft"}
                </button>

                <button type="button" onClick={() => onEdit(banner)} className={`${BTN_GHOST} !px-3 !py-2`}>
                    <Icon name="edit" size={14} />
                    Edit
                </button>

                <button type="button" onClick={() => onDelete(banner)} aria-label={`Delete ${banner.title}`} className={`${ICON_BTN} !h-9 !w-9 hover:!bg-red-500/10 hover:!text-red-400`}>
                    <Icon name="trash" />
                </button>
            </div>
        </li>
    );
});

function ConfirmDialog({ title, body, confirmLabel, onConfirm, onCancel }) {
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onCancel();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onCancel]);

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#181818] p-6 shadow-2xl">
                <h2 id="confirm-title" className="text-lg font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm text-gray-400">{body}</p>
                <div className="mt-6 flex justify-end gap-2">
                    <button type="button" autoFocus onClick={onCancel} className={BTN_GHOST}>Cancel</button>
                    <button type="button" onClick={onConfirm} className={`${BTN} bg-red-500/90 text-white hover:bg-red-500`}>{confirmLabel}</button>
                </div>
            </div>
        </div>
    );
}

/* ────────────────────────────────────────────────────────────
   Manager
   ──────────────────────────────────────────────────────────── */

const FILTERS = [
    ["all", "All"],
    ["published", "Published"],
    ["draft", "Drafts"],
];

const HeroSliderManager = () => {
    const [banners, setBanners] = useState([]);
    const [status, setStatus] = useState("loading"); // loading | ready | error
    const [loadError, setLoadError] = useState("");
    const [filter, setFilter] = useState("all");
    const [editor, setEditor] = useState(null); // null | { banner, defaultOrder }
    const [toDelete, setToDelete] = useState(null);
    const [pending, setPending] = useState(() => new Set());
    const [toast, setToast] = useState(null);

    const toastTimer = useRef(null);
    const bannersRef = useRef(banners);
    bannersRef.current = banners; // lets handlers stay stable without depending on `banners`

    /* ── helpers ── */

    const showToast = useCallback((message, kind = "success") => {
        clearTimeout(toastTimer.current);
        setToast({ message, kind });
        toastTimer.current = setTimeout(() => setToast(null), kind === "error" ? 6000 : 3000);
    }, []);

    useEffect(() => () => clearTimeout(toastTimer.current), []);

    const setBusy = useCallback((id, on) => {
        setPending((prev) => {
            const next = new Set(prev);
            if (on) next.add(id);
            else next.delete(id);
            return next;
        });
    }, []);

    /* ── load ── */

    const load = useCallback(async () => {
        setStatus("loading");
        try {
            const response = await adminFetch("/admin/hero-sliders");
            setBanners(byOrder(response?.data || []));
            setStatus("ready");
        } catch (error) {
            setLoadError(error?.message || "Couldn't load the banners.");
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    /* ── actions (optimistic: the UI updates first, rolls back if the server says no) ── */

    const patchBanner = useCallback(
        async (id, patch, doneMessage) => {
            const before = bannersRef.current;
            setBanners((list) => list.map((b) => (b._id === id ? { ...b, ...patch } : b)));
            setBusy(id, true);

            try {
                const response = await adminFetch(`/admin/hero-sliders/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(patch),
                });
                if (response?.data) setBanners((list) => list.map((b) => (b._id === id ? response.data : b)));
                if (doneMessage) showToast(doneMessage);
            } catch (error) {
                setBanners(before);
                showToast(error?.message || "Couldn't update the banner.", "error");
            } finally {
                setBusy(id, false);
            }
        },
        [setBusy, showToast]
    );

    const togglePublish = useCallback(
        (banner) => {
            const publishing = banner.status !== "published";
            patchBanner(banner._id, { status: publishing ? "published" : "draft" }, publishing ? "Published" : "Unpublished");
        },
        [patchBanner]
    );

    const moveBanner = useCallback(
        async (id, direction) => {
            const before = bannersRef.current;
            const from = before.findIndex((b) => b._id === id);
            const to = from + direction;
            if (from < 0 || to < 0 || to >= before.length) return;

            const next = [...before];
            [next[from], next[to]] = [next[to], next[from]];

            const was = new Map(before.map((b) => [b._id, b.sortOrder]));
            const renumbered = next.map((b, i) => ({ ...b, sortOrder: i }));
            const changed = renumbered.filter((b) => was.get(b._id) !== b.sortOrder);

            setBanners(renumbered);
            changed.forEach((b) => setBusy(b._id, true));

            try {
                await Promise.all(
                    changed.map((b) =>
                        adminFetch(`/admin/hero-sliders/${b._id}`, {
                            method: "PUT",
                            body: JSON.stringify({ sortOrder: b.sortOrder }),
                        })
                    )
                );
            } catch (error) {
                setBanners(before);
                showToast(error?.message || "Couldn't change the order.", "error");
            } finally {
                changed.forEach((b) => setBusy(b._id, false));
            }
        },
        [setBusy, showToast]
    );

    const confirmDelete = useCallback(async () => {
        const banner = toDelete;
        const before = bannersRef.current;
        setToDelete(null);
        setBanners((list) => list.filter((b) => b._id !== banner._id));

        try {
            await adminFetch(`/admin/hero-sliders/${banner._id}`, { method: "DELETE" });
            showToast("Banner deleted");
        } catch (error) {
            setBanners(before);
            showToast(error?.message || "Couldn't delete the banner.", "error");
        }
    }, [toDelete, showToast]);

    const saveBanner = useCallback(
        async (payload, id) => {
            const response = await adminFetch(id ? `/admin/hero-sliders/${id}` : "/admin/hero-sliders", {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(payload),
            });

            const saved = response?.data;
            if (saved?._id) {
                setBanners((list) => byOrder(id ? list.map((b) => (b._id === id ? saved : b)) : [...list, saved]));
            } else {
                await load(); // fallback if the API didn't return the saved banner
            }

            setEditor(null);
            showToast(id ? "Changes saved" : "Banner added");
        },
        [load, showToast]
    );

    const openCreate = useCallback(() => {
        const highest = Math.max(-1, ...bannersRef.current.map((b) => b.sortOrder ?? 0));
        setEditor({ banner: null, defaultOrder: highest + 1 });
    }, []);

    const openEdit = useCallback((banner) => setEditor({ banner, defaultOrder: 0 }), []);
    const closeEditor = useCallback(() => setEditor(null), []);
    const askDelete = useCallback((banner) => setToDelete(banner), []);
    const cancelDelete = useCallback(() => setToDelete(null), []);

    /* ── derived ── */

    const counts = useMemo(() => {
        const published = banners.filter((b) => b.status === "published").length;
        return { all: banners.length, published, draft: banners.length - published };
    }, [banners]);

    const visible = useMemo(
        () => (filter === "all" ? banners : banners.filter((b) => b.status === filter)),
        [banners, filter]
    );

    const canReorder = filter === "all" && banners.length > 1;

    /* ── render ── */

    return (
        <div className="mt-8">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-white">Hero banners</h2>
                    <p className="mt-1 max-w-xl text-sm text-gray-500">
                        The banners at the top of the homepage. Only published banners are shown, in the order listed here.
                    </p>
                </div>

                <button type="button" onClick={openCreate} className={BTN_PRIMARY}>
                    <Icon name="plus" />
                    Add banner
                </button>
            </div>

            {status === "ready" && banners.length > 0 && (
                <div className="mb-4 flex gap-1.5">
                    {FILTERS.map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={filter === value}
                            onClick={() => setFilter(value)}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${FOCUS} ${filter === value ? "bg-white/10 text-white" : "text-gray-500 hover:text-gray-300"}`}
                        >
                            {label}
                            <span className="ml-1.5 text-gray-500">{counts[value]}</span>
                        </button>
                    ))}
                </div>
            )}

            {status === "loading" && (
                <div className="space-y-3" aria-busy="true" aria-label="Loading banners">
                    {[0, 1, 2].map((n) => (
                        <div key={n} className="h-[88px] animate-pulse rounded-2xl bg-[#181818] motion-reduce:animate-none" />
                    ))}
                </div>
            )}

            {status === "error" && (
                <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
                    <p className="text-sm text-red-300">{loadError}</p>
                    <button type="button" onClick={load} className={`${BTN_GHOST} mt-4`}>Try again</button>
                </div>
            )}

            {status === "ready" && banners.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/10 bg-[#181818] p-10 text-center">
                    <p className="font-medium text-white">No banners yet</p>
                    <p className="mt-1 text-sm text-gray-500">Add a banner and publish it to show it on the homepage.</p>
                    <button type="button" onClick={openCreate} className={`${BTN_PRIMARY} mt-5`}>
                        <Icon name="plus" />
                        Add banner
                    </button>
                </div>
            )}

            {status === "ready" && banners.length > 0 && visible.length === 0 && (
                <p className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center text-sm text-gray-500">
                    No {filter === "draft" ? "draft" : "published"} banners.
                </p>
            )}

            {status === "ready" && visible.length > 0 && (
                <ul className="space-y-3">
                    {visible.map((banner, i) => (
                        <SliderRow
                            key={banner._id}
                            banner={banner}
                            index={i}
                            last={i === visible.length - 1}
                            canReorder={canReorder}
                            pending={pending.has(banner._id)}
                            onMove={moveBanner}
                            onToggle={togglePublish}
                            onEdit={openEdit}
                            onDelete={askDelete}
                        />
                    ))}
                </ul>
            )}

            {editor && (
                <SliderEditor
                    key={editor.banner?._id ?? "new"}
                    banner={editor.banner}
                    defaultOrder={editor.defaultOrder}
                    onSave={saveBanner}
                    onClose={closeEditor}
                />
            )}

            {toDelete && (
                <ConfirmDialog
                    title={`Delete "${toDelete.title}"?`}
                    body="This removes the banner from the homepage. You can't undo this."
                    confirmLabel="Delete banner"
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[10000] flex justify-center px-4">
                {toast && (
                    <div
                        className={`pointer-events-auto rounded-xl border px-4 py-2.5 text-sm shadow-xl ${toast.kind === "error"
                            ? "border-red-500/30 bg-red-950 text-red-200"
                            : "border-white/10 bg-[#262626] text-white"
                            }`}
                    >
                        {toast.message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HeroSliderManager;