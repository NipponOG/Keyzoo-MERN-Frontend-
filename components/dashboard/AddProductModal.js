'use client';

import {
    memo,
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';
import dynamic from 'next/dynamic';
import adminFetch from '@/lib/adminFetch';

/* -------------------------------------------------------------------------- */
/*  Lazy markdown editor (heavy: only loaded when it scrolls into view)       */
/* -------------------------------------------------------------------------- */

const MDEditor = dynamic(
    () => import('@uiw/react-md-editor'),
    {
        ssr: false,
        loading: () => (
            <div className="h-[260px] animate-pulse rounded-lg bg-white/5" />
        ),
    }
);

/* -------------------------------------------------------------------------- */
/*  Constants & pure helpers (outside the component = created once)           */
/* -------------------------------------------------------------------------- */

const uid = () => Math.random().toString(36).slice(2, 9);

const emptyRequirement = () => ({
    os: '',
    processor: '',
    memory: '',
    graphics: '',
    storage: '',
    sound: '',
    additional_notes: '',
});

const createInitialForm = () => ({
    title: '',
    slug: '',
    var_title: '',
    category: '',
    subCategory: '',
    platform: '',
    workPlatform: '',
    item: 'DIGITAL KEY',
    item_type: 'GAME',
    price: '',
    discountPrice: '',
    currency: 'INR',
    region: '',
    card_region: '',
    notice: '',
    description: '',
    descriptionkey: '',
    publisher: '',
    developer: '',
    releaseDate: '',
    editiondescription: '',
    age: '',
    minimumRequirement: emptyRequirement(),
    recommendedRequirement: emptyRequirement(),
    audio_language: [],
    interface_language: [],
    subtitles_language: [],
    image: '',
    gallery: [],
    platform_image: '',
    platform_icon_image: '',
    status: 'draft',
    available: false,
    isBestSeller: false,
    isRecommended: false,
    psn: false,
    rating: '0',
    relatedProducts: [],
    seo: '',
    Tags: [],
});

const createEdition = () => ({
    id: uid(),
    var_title: '',
    title: '',
    slug: '',
    price: '',
    discountPrice: '',
});

const createRegion = () => ({
    id: uid(),
    region: '',
    editions: [createEdition()],
});

const REQUIREMENT_FIELDS = [
    ['os', 'OS', 'Windows 10 / 11'],
    ['processor', 'Processor', 'Intel Core i5'],
    ['memory', 'Memory', '16 GB RAM'],
    ['graphics', 'Graphics', 'GTX 1060 / RX 580'],
    ['storage', 'Storage', '70 GB available space'],
    ['sound', 'Sound', 'DirectX compatible'],
    ['additional_notes', 'Additional notes', 'Anything else'],
];

const STATUS_OPTIONS = [
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
];
const ITEM_OPTIONS = [{ value: 'DIGITAL KEY', label: 'DIGITAL KEY' }];
const ITEM_TYPE_OPTIONS = [
    { value: 'GAME', label: 'GAME' },
    { value: 'SUBSCRIPTION', label: 'SUBSCRIPTION' },
];
const CURRENCY_OPTIONS = ['INR', 'USD', 'EUR', 'PLN'].map((v) => ({
    value: v,
    label: v,
}));

const FLAGS = [
    ['isBestSeller', 'Best seller'],
    ['isRecommended', 'Recommended'],
    ['available', 'Available'],
    ['psn', 'PSN'],
];

const splitList = (value) =>
    value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

const orNull = (v) => (v === '' || v == null ? null : v);

function buildPayload(form, creationType, hasVariations, regions) {
    let seo = null;
    if (form.seo.trim()) {
        try {
            seo = JSON.parse(form.seo);
        } catch {
            throw new Error('SEO must contain valid JSON.');
        }
    }

    const isGift = creationType === 'gift-card';

    const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        var_title: orNull(form.var_title),
        category: orNull(form.category),
        subCategory: orNull(form.subCategory),
        platform: orNull(form.platform),
        workPlatform: orNull(form.workPlatform),
        item: form.item || 'DIGITAL KEY',
        item_type: isGift ? 'GIFT CARD' : form.item_type || 'GAME',

        price: form.price,
        discountPrice: form.discountPrice,
        currency: form.currency || 'INR',
        region: orNull(form.region),
        card_region: orNull(form.card_region),

        notice: orNull(form.notice),
        description: orNull(form.description),
        descriptionkey: orNull(form.descriptionkey),
        publisher: orNull(form.publisher),
        developer: orNull(form.developer),
        releaseDate: orNull(form.releaseDate),
        editiondescription: orNull(form.editiondescription),
        age: orNull(form.age),

        minimumRequirement: form.minimumRequirement,
        recommendedRequirement: form.recommendedRequirement,

        audio_language: form.audio_language,
        interface_language: form.interface_language,
        subtitles_language: form.subtitles_language,

        image: orNull(form.image),
        gallery: form.gallery,
        platform_image: orNull(form.platform_image),
        platform_icon_image: orNull(form.platform_icon_image),

        status: form.status || 'draft',
        available: form.available,
        isBestSeller: form.isBestSeller,
        isRecommended: form.isRecommended,
        psn: form.psn,
        rating: form.rating || 0,
        relatedProducts: form.relatedProducts,
        seo,
        Tags: form.Tags,
    };

    if (hasVariations) {
        const cleanEdition = (e) => ({
            var_title: e.var_title.trim(),
            title: e.title.trim(),
            slug: e.slug.trim(),
            price: e.price,
            discountPrice: e.discountPrice,
        });

        if (isGift) {
            payload.variations = regions.flatMap((r) =>
                r.editions.map((e) => ({
                    region: r.region.trim(),
                    ...cleanEdition(e),
                }))
            );
        } else {
            payload.regions = regions.map((r) => ({
                region: r.region.trim(),
                editions: r.editions.map(cleanEdition),
            }));
        }
    }

    return payload;
}

function validate(form, hasVariations, regions) {
    if (!form.title.trim()) return 'Title is required.';
    if (form.price === '' || form.discountPrice === '')
        return 'Price and discount price are required.';
    if (Number(form.discountPrice) > Number(form.price))
        return 'Discount price cannot be higher than price.';
    if (!form.region.trim()) return 'Region is required.';
    if (!form.var_title.trim()) return 'Edition / denomination is required.';

    if (hasVariations) {
        for (const [ri, r] of regions.entries()) {
            if (!r.region.trim()) return `Region ${ri + 1}: name is required.`;
            for (const [ei, e] of r.editions.entries()) {
                const where = `Region ${ri + 1}, edition ${ei + 1}`;
                if (!e.var_title.trim()) return `${where}: edition name is required.`;
                if (e.price === '' || e.discountPrice === '')
                    return `${where}: price and discount price are required.`;
                if (Number(e.discountPrice) > Number(e.price))
                    return `${where}: discount price is higher than price.`;
            }
        }
    }
    return '';
}

/* -------------------------------------------------------------------------- */
/*  Uploads                                                                    */
/* -------------------------------------------------------------------------- */

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Downscale big raster images in the browser → much faster uploads. */
async function compressImage(file) {
    const skip =
        file.size < 1.5 * 1024 * 1024 ||
        /gif|svg/.test(file.type) ||
        typeof createImageBitmap !== 'function';
    if (skip) return file;

    try {
        const bitmap = await createImageBitmap(file);
        const MAX = 2000;
        const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close?.();

        const blob = await new Promise((res) =>
            canvas.toBlob(res, 'image/webp', 0.88)
        );
        if (!blob || blob.size >= file.size) return file;

        return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', {
            type: 'image/webp',
        });
    } catch {
        return file;
    }
}

async function uploadImage(rawFile, folder) {
    if (!rawFile.type.startsWith('image/'))
        throw new Error('Only image files are allowed.');
    if (rawFile.size > MAX_UPLOAD_BYTES)
        throw new Error('Image must be smaller than 10 MB.');

    const token = sessionStorage.getItem('admin_jwt');
    if (!token) throw new Error('Admin session expired. Please log in again.');

    const file = await compressImage(rawFile);

    const body = new FormData();
    body.append('image', file);
    body.append('folder', folder);

    const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/media/upload`,
        {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body,
        }
    );
    const data = await res.json();

    if (res.status === 401) {
        sessionStorage.removeItem('admin_jwt');
        window.location.href = '/admin/login';
        throw new Error('Admin session expired.');
    }
    if (!res.ok) throw new Error(data.message || 'Image upload failed.');
    if (!data.success || !data.data?.url)
        throw new Error('Upload succeeded but no image URL was returned.');

    return data.data.url;
}

/** Run `worker` over `items` with limited concurrency, keeping order. */
async function runPool(items, limit, worker) {
    const out = new Array(items.length);
    let next = 0;
    await Promise.all(
        Array.from({ length: Math.min(limit, items.length) }, async () => {
            while (next < items.length) {
                const i = next++;
                try {
                    out[i] = { url: await worker(items[i]) };
                } catch (error) {
                    out[i] = { error };
                }
            }
        })
    );
    return out;
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                     */
/* -------------------------------------------------------------------------- */

const ctl =
    'h-10 w-full rounded-lg border border-white/10 bg-[#1f1f23] px-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20';
const ghostBtn =
    'rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-gray-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50';

/* -------------------------------------------------------------------------- */
/*  Small memoized building blocks                                             */
/*  (onChange always receives (name, value) so a single stable callback works) */
/* -------------------------------------------------------------------------- */

const Label = ({ children, required, hint }) => (
    <label className="mb-1.5 block text-xs font-medium text-gray-400">
        {children}
        {required && <span className="ml-1 text-red-400">*</span>}
        {hint && (
            <span className="ml-2 font-normal text-gray-600">{hint}</span>
        )}
    </label>
);

const Field = memo(function Field({
    label,
    name,
    value,
    onChange,
    placeholder,
    type = 'text',
    required,
    hint,
    min,
    max,
    step,
}) {
    return (
        <div>
            <Label required={required} hint={hint}>
                {label}
            </Label>
            <input
                type={type}
                value={value}
                min={min}
                max={max}
                step={step}
                placeholder={placeholder}
                onChange={(e) => onChange(name, e.target.value)}
                className={ctl}
            />
        </div>
    );
});

const SelectField = memo(function SelectField({
    label,
    name,
    value,
    onChange,
    options,
}) {
    return (
        <div>
            <Label>{label}</Label>
            <select
                value={value}
                onChange={(e) => onChange(name, e.target.value)}
                className={`${ctl} cursor-pointer`}
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value} className="bg-[#1f1f23]">
                        {o.label}
                    </option>
                ))}
            </select>
        </div>
    );
});

const TextareaField = memo(function TextareaField({
    label,
    name,
    value,
    onChange,
    placeholder,
    mono,
}) {
    return (
        <div>
            <Label>{label}</Label>
            <textarea
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(name, e.target.value)}
                className={`min-h-[96px] w-full resize-y rounded-lg border border-white/10 bg-[#1f1f23] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 ${mono ? 'font-mono text-xs' : ''
                    }`}
            />
        </div>
    );
});

const Switch = memo(function Switch({ label, name, checked, onChange }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(name, !checked)}
            className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2.5 text-left transition hover:bg-white/5"
        >
            <span className="text-xs text-gray-300">{label}</span>
            <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-indigo-500' : 'bg-white/15'
                    }`}
            >
                <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'
                        }`}
                />
            </span>
        </button>
    );
});

/** Chip input: Enter / comma / blur commits, paste splits on commas. */
const TagInput = memo(function TagInput({
    label,
    name,
    value,
    onChange,
    placeholder,
    hint,
}) {
    const [draft, setDraft] = useState('');

    const commit = (text) => {
        const items = splitList(text);
        if (!items.length) return;
        onChange(name, [...new Set([...value, ...items])]);
        setDraft('');
    };

    return (
        <div>
            <Label hint={hint}>{label}</Label>
            <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#1f1f23] px-2 py-1.5 transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20">
                {value.map((tag) => (
                    <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-500/15 px-2 py-1 text-xs text-indigo-200"
                    >
                        {tag}
                        <button
                            type="button"
                            aria-label={`Remove ${tag}`}
                            onClick={() =>
                                onChange(
                                    name,
                                    value.filter((t) => t !== tag)
                                )
                            }
                            className="text-indigo-300 hover:text-white"
                        >
                            ×
                        </button>
                    </span>
                ))}
                <input
                    value={draft}
                    placeholder={value.length ? '' : placeholder}
                    onChange={(e) => {
                        const v = e.target.value;
                        if (v.includes(',')) commit(v);
                        else setDraft(v);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            commit(draft);
                        } else if (e.key === 'Backspace' && !draft && value.length) {
                            onChange(name, value.slice(0, -1));
                        }
                    }}
                    onBlur={() => commit(draft)}
                    className="min-w-[120px] flex-1 bg-transparent px-1 text-sm text-white outline-none placeholder:text-gray-500"
                />
            </div>
        </div>
    );
});

/** Mounts the heavy editor only when it is near the viewport. */
const LazyEditor = memo(function LazyEditor({ label, name, value, onChange }) {
    const holder = useRef(null);
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (show) return;
        const el = holder.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setShow(true);
            return;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShow(true);
                    io.disconnect();
                }
            },
            { rootMargin: '300px' }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [show]);

    return (
        <div ref={holder}>
            <Label>{label}</Label>
            {show ? (
                <div data-color-mode="dark">
                    <MDEditor
                        value={value}
                        onChange={(v) => onChange(name, v || '')}
                        preview="edit"
                        height={260}
                        visibleDragbar={false}
                    />
                </div>
            ) : (
                <div className="h-[260px] rounded-lg bg-white/5" />
            )}
        </div>
    );
});

const ImagePreview = memo(function ImagePreview({ src, alt, className = '' }) {
    const [state, setState] = useState('loading');

    return (
        <div
            className={`relative overflow-hidden rounded-lg border bg-[#141414] ${state === 'error'
                    ? 'border-red-500/30 bg-red-500/5'
                    : 'border-white/10'
                } ${className}`}
        >
            {state === 'error' ? (
                <div className="flex h-full w-full items-center justify-center text-[11px] text-red-400">
                    Image unavailable
                </div>
            ) : (
                <>
                    {state === 'loading' && (
                        <div className="absolute inset-0 animate-pulse bg-white/5" />
                    )}
                    <img
                        src={src}
                        alt={alt}
                        loading="lazy"
                        decoding="async"
                        onLoad={() => setState('ready')}
                        onError={() => setState('error')}
                        className={`h-full w-full object-contain p-1.5 transition-opacity ${state === 'ready' ? 'opacity-100' : 'opacity-0'
                            }`}
                    />
                </>
            )}
        </div>
    );
});

const Spinner = () => (
    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-indigo-500" />
);

/** Upload-or-paste-URL control for one image. Keeps its own upload state. */
const ImageField = memo(function ImageField({
    label,
    hint,
    name,
    value,
    onChange,
    folder,
    onError,
    previewClass = 'h-32 w-48',
}) {
    const inputRef = useRef(null);
    const [busy, setBusy] = useState(false);

    const onFile = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        onError('');
        setBusy(true);
        try {
            onChange(name, await uploadImage(file, folder));
        } catch (err) {
            onError(err.message || 'Image upload failed.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            <Label hint={hint}>{label}</Label>
            <div className="flex items-start gap-3">
                {value ? (
                    <ImagePreview
                        key={value}
                        src={value}
                        alt={label}
                        className={`shrink-0 ${previewClass}`}
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        disabled={busy}
                        className={`flex shrink-0 items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/[0.025] text-xs text-gray-500 transition hover:border-indigo-500/50 hover:text-white disabled:opacity-50 ${previewClass}`}
                    >
                        {busy ? <Spinner /> : '+ Upload'}
                    </button>
                )}

                <div className="min-w-0 flex-1 space-y-2">
                    <input
                        type="url"
                        value={value}
                        onChange={(e) => onChange(name, e.target.value)}
                        placeholder="Paste an image URL"
                        className={ctl}
                    />
                    <div className="flex gap-2">
                        <button
                            type="button"
                            className={ghostBtn}
                            disabled={busy}
                            onClick={() => inputRef.current?.click()}
                        >
                            {busy ? 'Uploading…' : value ? 'Replace' : 'Upload from PC'}
                        </button>
                        {value && (
                            <button
                                type="button"
                                className={`${ghostBtn} hover:text-red-400`}
                                onClick={() => onChange(name, '')}
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={onFile}
            />
        </div>
    );
});

const GalleryField = memo(function GalleryField({
    value,
    onChange,
    folder,
    onError,
}) {
    const inputRef = useRef(null);
    const [busy, setBusy] = useState(false);
    const [urlDraft, setUrlDraft] = useState('');

    const onFiles = async (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        if (!files.length) return;
        onError('');
        setBusy(true);
        // 3 uploads in parallel instead of one-by-one
        const results = await runPool(files, 3, (f) => uploadImage(f, folder));
        const urls = results.filter((r) => r.url).map((r) => r.url);
        const failed = results.find((r) => r.error);
        if (urls.length) onChange('gallery', [...value, ...urls]);
        if (failed) onError(failed.error.message || 'Gallery upload failed.');
        setBusy(false);
    };

    const addUrls = () => {
        const urls = splitList(urlDraft);
        if (urls.length) onChange('gallery', [...new Set([...value, ...urls])]);
        setUrlDraft('');
    };

    return (
        <div>
            <Label hint="Multiple images, uploaded 3 at a time">
                Gallery images
            </Label>

            {value.length > 0 && (
                <div className="mb-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                    {value.map((url, i) => (
                        <div key={`${url}-${i}`} className="group relative">
                            <ImagePreview
                                src={url}
                                alt={`Gallery ${i + 1}`}
                                className="h-24 w-full"
                            />
                            <button
                                type="button"
                                aria-label="Remove image"
                                onClick={() =>
                                    onChange(
                                        'gallery',
                                        value.filter((_, idx) => idx !== i)
                                    )
                                }
                                className="absolute right-1 top-1 hidden h-6 w-6 items-center justify-center rounded-md bg-black/70 text-sm text-white hover:bg-red-500 group-hover:flex"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => inputRef.current?.click()}
                    className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-dashed border-white/15 bg-white/[0.025] px-4 text-xs text-gray-300 transition hover:border-indigo-500/50 hover:text-white disabled:opacity-50"
                >
                    {busy ? (
                        <>
                            <Spinner /> Uploading…
                        </>
                    ) : (
                        '+ Upload images'
                    )}
                </button>
                <input
                    type="url"
                    value={urlDraft}
                    onChange={(e) => setUrlDraft(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            addUrls();
                        }
                    }}
                    placeholder="…or paste image URL(s), comma separated"
                    className={ctl}
                />
                <button type="button" className={ghostBtn} onClick={addUrls}>
                    Add
                </button>
            </div>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={onFiles}
            />
        </div>
    );
});

const RequirementBlock = memo(function RequirementBlock({
    title,
    group,
    value,
    onChange,
}) {
    return (
        <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                {title}
            </h4>
            {REQUIREMENT_FIELDS.map(([field, label, placeholder]) => (
                <div key={field}>
                    <Label>{label}</Label>
                    <input
                        value={value[field]}
                        placeholder={placeholder}
                        onChange={(e) => onChange(group, field, e.target.value)}
                        className={ctl}
                    />
                </div>
            ))}
        </div>
    );
});

const RegionCard = memo(function RegionCard({
    region,
    index,
    canRemove,
    onRegionChange,
    onRegionRemove,
    onEditionAdd,
    onEditionChange,
    onEditionRemove,
}) {
    const rid = region.id;
    const setRegionName = useCallback(
        (_, v) => onRegionChange(rid, v),
        [rid, onRegionChange]
    );

    return (
        <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
            <div className="mb-4 flex items-end gap-3">
                <div className="flex-1">
                    <Field
                        label={`Region ${index + 1}`}
                        name="region"
                        value={region.region}
                        onChange={setRegionName}
                        placeholder="GLOBAL"
                        required
                    />
                </div>
                {canRemove && (
                    <button
                        type="button"
                        onClick={() => onRegionRemove(rid)}
                        className="h-10 rounded-lg px-3 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
                    >
                        Remove region
                    </button>
                )}
            </div>

            <div className="space-y-3">
                {region.editions.map((edition, ei) => (
                    <EditionRow
                        key={edition.id}
                        regionId={rid}
                        edition={edition}
                        index={ei}
                        canRemove={region.editions.length > 1}
                        onChange={onEditionChange}
                        onRemove={onEditionRemove}
                    />
                ))}
            </div>

            <button
                type="button"
                onClick={() => onEditionAdd(rid)}
                className="mt-3 rounded-lg border border-dashed border-white/15 px-4 py-2 text-xs font-medium text-gray-400 transition hover:border-indigo-500/50 hover:text-white"
            >
                + Add edition
            </button>
        </div>
    );
});

const EditionRow = memo(function EditionRow({
    regionId,
    edition,
    index,
    canRemove,
    onChange,
    onRemove,
}) {
    const eid = edition.id;
    const set = useCallback(
        (field, v) => onChange(regionId, eid, field, v),
        [regionId, eid, onChange]
    );

    return (
        <div className="rounded-lg border border-white/10 bg-[#1b1b1f] p-3.5">
            <div className="mb-3 flex items-center justify-between">
                <h5 className="text-xs font-semibold text-white">
                    Edition {index + 1}
                </h5>
                {canRemove && (
                    <button
                        type="button"
                        onClick={() => onRemove(regionId, eid)}
                        className="text-xs text-red-400 hover:text-red-300"
                    >
                        Remove
                    </button>
                )}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                <div className="md:col-span-2">
                    <Field
                        label="Edition"
                        name="var_title"
                        value={edition.var_title}
                        onChange={set}
                        placeholder="Standard Edition"
                        required
                    />
                </div>
                <div className="md:col-span-4">
                    <Field
                        label="Product title"
                        name="title"
                        value={edition.title}
                        onChange={set}
                        placeholder="Grand Theft Auto V (India) (PC) - Rockstar - Digital Key"
                    />
                </div>
                <div className="md:col-span-2">
                    <Field
                        label="Slug"
                        name="slug"
                        value={edition.slug}
                        onChange={set}
                        placeholder="Auto-generated if empty"
                    />
                </div>
                <div className="md:col-span-2">
                    <Field
                        label="Price"
                        name="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={edition.price}
                        onChange={set}
                        placeholder="0"
                        required
                    />
                </div>
                <div className="md:col-span-2">
                    <Field
                        label="Discount price"
                        name="discountPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        value={edition.discountPrice}
                        onChange={set}
                        placeholder="0"
                        required
                    />
                </div>
            </div>
        </div>
    );
});

/** Collapsible card. Closed sections render no children at all. */
function Section({ id, title, description, open, onToggle, children }) {
    return (
        <section
            id={`sec-${id}`}
            className="scroll-mt-4 rounded-2xl border border-white/10 bg-white/[0.025]"
        >
            <button
                type="button"
                onClick={() => onToggle(id)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
                <div>
                    <h3 className="text-sm font-semibold text-white">{title}</h3>
                    {description && (
                        <p className="mt-0.5 text-xs text-gray-500">{description}</p>
                    )}
                </div>
                <svg
                    className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${open ? 'rotate-180' : ''
                        }`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                >
                    <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
                </svg>
            </button>
            {open && <div className="border-t border-white/10 p-5">{children}</div>}
        </section>
    );
}

/* -------------------------------------------------------------------------- */
/*  Modal                                                                      */
/* -------------------------------------------------------------------------- */

const DEFAULT_OPEN = {
    basics: true,
    pricing: true,
    variations: true,
    details: true,
    media: true,
    requirements: false,
    seo: false,
    related: false,
};

function ModalBody({ onClose, onCreated }) {
    const [form, setForm] = useState(createInitialForm);
    const [creationType, setCreationType] = useState('product');
    const [hasVariations, setHasVariations] = useState(false);
    const [regions, setRegions] = useState(() => [createRegion()]);
    const [openMap, setOpenMap] = useState(DEFAULT_OPEN);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [uploadError, setUploadError] = useState('');
    const dirtyRef = useRef(false);
    const scrollRef = useRef(null);

    const isGift = creationType === 'gift-card';
    const showRequirements = !isGift && form.item_type === 'GAME';

    /* ---- stable handlers (identity never changes → memo'd children skip) -- */

    const setField = useCallback((name, value) => {
        dirtyRef.current = true;
        setForm((p) => (p[name] === value ? p : { ...p, [name]: value }));
    }, []);

    const setRequirement = useCallback((group, field, value) => {
        dirtyRef.current = true;
        setForm((p) => ({ ...p, [group]: { ...p[group], [field]: value } }));
    }, []);

    const toggleSection = useCallback(
        (id) => setOpenMap((p) => ({ ...p, [id]: !p[id] })),
        []
    );

    const goTo = useCallback((id) => {
        setOpenMap((p) => ({ ...p, [id]: true }));
        requestAnimationFrame(() =>
            document
                .getElementById(`sec-${id}`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        );
    }, []);

    const patchRegion = useCallback((id, region) => {
        dirtyRef.current = true;
        setRegions((p) => p.map((r) => (r.id === id ? { ...r, region } : r)));
    }, []);
    const removeRegion = useCallback(
        (id) => setRegions((p) => p.filter((r) => r.id !== id)),
        []
    );
    const addRegion = useCallback(
        () => setRegions((p) => [...p, createRegion()]),
        []
    );
    const addEdition = useCallback(
        (rid) =>
            setRegions((p) =>
                p.map((r) =>
                    r.id === rid
                        ? { ...r, editions: [...r.editions, createEdition()] }
                        : r
                )
            ),
        []
    );
    const patchEdition = useCallback((rid, eid, field, value) => {
        dirtyRef.current = true;
        setRegions((p) =>
            p.map((r) =>
                r.id !== rid
                    ? r
                    : {
                        ...r,
                        editions: r.editions.map((e) =>
                            e.id === eid ? { ...e, [field]: value } : e
                        ),
                    }
            )
        );
    }, []);
    const removeEdition = useCallback(
        (rid, eid) =>
            setRegions((p) =>
                p.map((r) =>
                    r.id === rid
                        ? { ...r, editions: r.editions.filter((e) => e.id !== eid) }
                        : r
                )
            ),
        []
    );

    /* ---- close handling -------------------------------------------------- */

    const handleClose = useCallback(() => {
        if (loading) return;
        if (
            dirtyRef.current &&
            !window.confirm('Discard this product? Your changes will be lost.')
        )
            return;
        onClose();
    }, [loading, onClose]);

    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => e.key === 'Escape' && handleClose();
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
        };
    }, [handleClose]);

    /* ---- submit ---------------------------------------------------------- */

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        const problem = validate(form, hasVariations, regions);
        if (problem) {
            setError(problem);
            scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setError('');
        setLoading(true);
        try {
            const payload = buildPayload(form, creationType, hasVariations, regions);
            const base = isGift ? '/admin/gift-cards' : '/admin/products';
            const data = await adminFetch(
                hasVariations ? `${base}/with-variations` : base,
                { method: 'POST', body: JSON.stringify(payload) }
            );
            if (onCreated) await onCreated(data);
            dirtyRef.current = false;
            onClose();
        } catch (err) {
            console.error('Failed to create:', err);
            setError(err.message || 'Failed to create product');
            scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setLoading(false);
        }
    };

    const label = isGift ? 'gift card' : 'product';
    const imgFolder = isGift ? 'keyzoo/gift-cards' : 'keyzoo/products';

    const nav = [
        ['basics', 'Basics'],
        ['pricing', 'Pricing'],
        hasVariations && ['variations', 'Variations'],
        ['details', 'Details'],
        ['media', 'Media'],
        showRequirements && ['requirements', 'Requirements'],
        ['seo', 'SEO & tags'],
        ['related', 'Related'],
    ].filter(Boolean);

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
            onMouseDown={(e) => e.target === e.currentTarget && handleClose()}
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                role="dialog"
                aria-modal="true"
                className="flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#17171a] text-white shadow-2xl"
            >
                {/* Header */}
                <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold capitalize">
                            Add {label}
                        </h2>
                        <p className="text-xs text-gray-500">
                            Create a new {label} for your store.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex rounded-xl border border-white/10 bg-white/[0.03] p-1">
                            {[
                                ['product', 'Product'],
                                ['gift-card', 'Gift card'],
                            ].map(([value, text]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setCreationType(value)}
                                    className={`rounded-lg px-4 py-1.5 text-xs font-medium transition ${creationType === value
                                            ? 'bg-indigo-500 text-white'
                                            : 'text-gray-400 hover:text-white'
                                        }`}
                                >
                                    {text}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            aria-label="Close"
                            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-xl text-gray-400 transition hover:bg-white/10 hover:text-white"
                        >
                            ×
                        </button>
                    </div>
                </header>

                {/* Body */}
                <div className="flex min-h-0 flex-1">
                    <nav className="hidden w-44 shrink-0 space-y-1 border-r border-white/10 p-3 lg:block">
                        {nav.map(([id, text]) => (
                            <button
                                key={id}
                                type="button"
                                onClick={() => goTo(id)}
                                className="block w-full rounded-lg px-3 py-2 text-left text-xs text-gray-400 transition hover:bg-white/5 hover:text-white"
                            >
                                {text}
                            </button>
                        ))}
                    </nav>

                    <div
                        ref={scrollRef}
                        className="min-w-0 flex-1 space-y-4 overflow-y-auto p-5"
                    >
                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                            >
                                {error}
                            </div>
                        )}

                        {/* Basics + settings */}
                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
                            <Section
                                id="basics"
                                title={isGift ? 'Gift card information' : 'Product information'}
                                description="Core info used to identify and classify the item."
                                open={openMap.basics}
                                onToggle={toggleSection}
                            >
                                <div className="space-y-4">
                                    <Field
                                        label="Title"
                                        name="title"
                                        value={form.title}
                                        onChange={setField}
                                        placeholder={
                                            isGift
                                                ? 'PlayStation Store Gift Card'
                                                : 'Clair Obscur: Expedition 33'
                                        }
                                        required
                                    />
                                    <Field
                                        label="Slug"
                                        name="slug"
                                        value={form.slug}
                                        onChange={setField}
                                        placeholder="Leave empty to generate automatically"
                                    />
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <Field
                                            label="Category"
                                            name="category"
                                            value={form.category}
                                            onChange={setField}
                                            placeholder={isGift ? 'gift-card' : 'Games'}
                                        />
                                        <Field
                                            label="Sub category"
                                            name="subCategory"
                                            value={form.subCategory}
                                            onChange={setField}
                                            placeholder="Action / RPG"
                                        />
                                        <Field
                                            label="Platform"
                                            name="platform"
                                            value={form.platform}
                                            onChange={setField}
                                            placeholder={isGift ? 'PlayStation' : 'Steam'}
                                        />
                                        <Field
                                            label="Work platform"
                                            name="workPlatform"
                                            value={form.workPlatform}
                                            onChange={setField}
                                            placeholder="PC"
                                        />
                                    </div>
                                </div>
                            </Section>

                            <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                                <h3 className="mb-4 text-sm font-semibold">Settings</h3>
                                <div className="space-y-4">
                                    <SelectField
                                        label="Status"
                                        name="status"
                                        value={form.status}
                                        onChange={setField}
                                        options={STATUS_OPTIONS}
                                    />
                                    <SelectField
                                        label="Item"
                                        name="item"
                                        value={form.item}
                                        onChange={setField}
                                        options={ITEM_OPTIONS}
                                    />
                                    {isGift ? (
                                        <div>
                                            <Label>Item type</Label>
                                            <div className="flex h-10 items-center rounded-lg border border-white/10 bg-white/[0.025] px-3 text-sm text-gray-400">
                                                GIFT CARD
                                            </div>
                                        </div>
                                    ) : (
                                        <SelectField
                                            label="Item type"
                                            name="item_type"
                                            value={form.item_type}
                                            onChange={setField}
                                            options={ITEM_TYPE_OPTIONS}
                                        />
                                    )}
                                    <Field
                                        label="Rating"
                                        name="rating"
                                        type="number"
                                        min="0"
                                        max="5"
                                        step="0.1"
                                        value={form.rating}
                                        onChange={setField}
                                        placeholder="0"
                                    />
                                    <div className="space-y-2 pt-1">
                                        {FLAGS.map(([name, text]) => (
                                            <Switch
                                                key={name}
                                                label={text}
                                                name={name}
                                                checked={form[name]}
                                                onChange={setField}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pricing */}
                        <Section
                            id="pricing"
                            title="Pricing & region"
                            description="Selling price, discount and regional availability."
                            open={openMap.pricing}
                            onToggle={toggleSection}
                        >
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <Field
                                    label="Price"
                                    name="price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={setField}
                                    placeholder="1999"
                                    required
                                />
                                <Field
                                    label="Discount price"
                                    name="discountPrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.discountPrice}
                                    onChange={setField}
                                    placeholder="1499"
                                    required
                                />
                                <SelectField
                                    label="Currency"
                                    name="currency"
                                    value={form.currency}
                                    onChange={setField}
                                    options={CURRENCY_OPTIONS}
                                />
                                <Field
                                    label="Region"
                                    name="region"
                                    value={form.region}
                                    onChange={setField}
                                    placeholder={isGift ? 'India' : 'Global'}
                                    required
                                />
                                <Field
                                    label={isGift ? 'Denomination / edition' : 'Edition'}
                                    name="var_title"
                                    value={form.var_title}
                                    onChange={setField}
                                    placeholder={isGift ? '₹1000' : 'Standard Edition'}
                                    required
                                />
                                <Field
                                    label="Card region"
                                    name="card_region"
                                    value={form.card_region}
                                    onChange={setField}
                                    placeholder="PL"
                                />
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3">
                                <div>
                                    <p className="text-sm font-medium">Has variations</p>
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        {isGift
                                            ? 'Denominations such as 100 PLN, 150 PLN, 200 PLN.'
                                            : 'Editions such as Standard and Premium, per region.'}
                                    </p>
                                </div>
                                <Switch
                                    label=""
                                    name="hasVariations"
                                    checked={hasVariations}
                                    onChange={(_, v) => setHasVariations(v)}
                                />
                            </div>
                        </Section>

                        {/* Variations */}
                        {hasVariations && (
                            <Section
                                id="variations"
                                title={isGift ? 'Gift card variations' : 'Product variations'}
                                description={
                                    isGift
                                        ? 'Each denomination becomes its own gift card.'
                                        : 'Each edition becomes its own product.'
                                }
                                open={openMap.variations}
                                onToggle={toggleSection}
                            >
                                <div className="space-y-4">
                                    {regions.map((region, i) => (
                                        <RegionCard
                                            key={region.id}
                                            region={region}
                                            index={i}
                                            canRemove={regions.length > 1}
                                            onRegionChange={patchRegion}
                                            onRegionRemove={removeRegion}
                                            onEditionAdd={addEdition}
                                            onEditionChange={patchEdition}
                                            onEditionRemove={removeEdition}
                                        />
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addRegion}
                                        className="w-full rounded-xl border border-dashed border-white/15 px-4 py-3 text-xs font-medium text-gray-400 transition hover:border-indigo-500/50 hover:text-white"
                                    >
                                        + Add region
                                    </button>
                                </div>
                            </Section>
                        )}

                        {/* Details */}
                        <Section
                            id="details"
                            title={isGift ? 'Gift card details' : 'Product details'}
                            description="Content and metadata shown on the product page."
                            open={openMap.details}
                            onToggle={toggleSection}
                        >
                            <div className="space-y-5">
                                <TextareaField
                                    label="Notice"
                                    name="notice"
                                    value={form.notice}
                                    onChange={setField}
                                    placeholder="Important notice shown to customers…"
                                />
                                <LazyEditor
                                    label="Description"
                                    name="description"
                                    value={form.description}
                                    onChange={setField}
                                />
                                <LazyEditor
                                    label="Description key"
                                    name="descriptionkey"
                                    value={form.descriptionkey}
                                    onChange={setField}
                                />
                                <LazyEditor
                                    label="Edition description"
                                    name="editiondescription"
                                    value={form.editiondescription}
                                    onChange={setField}
                                />
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                                    <Field
                                        label="Publisher"
                                        name="publisher"
                                        value={form.publisher}
                                        onChange={setField}
                                        placeholder="Publisher"
                                    />
                                    <Field
                                        label="Developer"
                                        name="developer"
                                        value={form.developer}
                                        onChange={setField}
                                        placeholder="Developer"
                                    />
                                    <Field
                                        label="Release date"
                                        name="releaseDate"
                                        type="date"
                                        value={form.releaseDate}
                                        onChange={setField}
                                    />
                                    <Field
                                        label="Age"
                                        name="age"
                                        value={form.age}
                                        onChange={setField}
                                        placeholder="18+"
                                    />
                                </div>
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <TagInput
                                        label="Audio language"
                                        name="audio_language"
                                        value={form.audio_language}
                                        onChange={setField}
                                        placeholder="English, French…"
                                    />
                                    <TagInput
                                        label="Interface language"
                                        name="interface_language"
                                        value={form.interface_language}
                                        onChange={setField}
                                        placeholder="English, German…"
                                    />
                                    <TagInput
                                        label="Subtitles language"
                                        name="subtitles_language"
                                        value={form.subtitles_language}
                                        onChange={setField}
                                        placeholder="English, Spanish…"
                                    />
                                </div>
                            </div>
                        </Section>

                        {/* Media */}
                        <Section
                            id="media"
                            title="Media"
                            description="Images are compressed in your browser, then stored on Cloudinary."
                            open={openMap.media}
                            onToggle={toggleSection}
                        >
                            <div className="space-y-6">
                                {uploadError && (
                                    <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                                        {uploadError}
                                    </div>
                                )}
                                <ImageField
                                    label="Product image"
                                    hint="Shown on cards and the product page"
                                    name="image"
                                    value={form.image}
                                    onChange={setField}
                                    folder={imgFolder}
                                    onError={setUploadError}
                                    previewClass="h-40 w-56"
                                />
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <ImageField
                                        label="Platform image"
                                        name="platform_image"
                                        value={form.platform_image}
                                        onChange={setField}
                                        folder="keyzoo/platforms"
                                        onError={setUploadError}
                                        previewClass="h-24 w-32"
                                    />
                                    <ImageField
                                        label="Platform icon"
                                        name="platform_icon_image"
                                        value={form.platform_icon_image}
                                        onChange={setField}
                                        folder="keyzoo/platform-icons"
                                        onError={setUploadError}
                                        previewClass="h-24 w-24"
                                    />
                                </div>
                                <GalleryField
                                    value={form.gallery}
                                    onChange={setField}
                                    folder={`${imgFolder}/gallery`}
                                    onError={setUploadError}
                                />
                            </div>
                        </Section>

                        {/* Requirements (games only) */}
                        {showRequirements && (
                            <Section
                                id="requirements"
                                title="System requirements"
                                description="Minimum and recommended PC configuration."
                                open={openMap.requirements}
                                onToggle={toggleSection}
                            >
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                    <RequirementBlock
                                        title="Minimum"
                                        group="minimumRequirement"
                                        value={form.minimumRequirement}
                                        onChange={setRequirement}
                                    />
                                    <RequirementBlock
                                        title="Recommended"
                                        group="recommendedRequirement"
                                        value={form.recommendedRequirement}
                                        onChange={setRequirement}
                                    />
                                </div>
                            </Section>
                        )}

                        {/* SEO */}
                        <Section
                            id="seo"
                            title="SEO & tags"
                            description="Optional search metadata and tags."
                            open={openMap.seo}
                            onToggle={toggleSection}
                        >
                            <div className="space-y-4">
                                <TextareaField
                                    label="SEO JSON"
                                    name="seo"
                                    value={form.seo}
                                    onChange={setField}
                                    mono
                                    placeholder={`{\n  "metaTitle": "",\n  "metaDescription": "",\n  "keywords": []\n}`}
                                />
                                <TagInput
                                    label="Tags"
                                    name="Tags"
                                    value={form.Tags}
                                    onChange={setField}
                                    placeholder="action, rpg, steam, pc"
                                    hint="Press Enter or comma"
                                />
                            </div>
                        </Section>

                        {/* Related */}
                        <Section
                            id="related"
                            title="Related products"
                            description="MongoDB product IDs."
                            open={openMap.related}
                            onToggle={toggleSection}
                        >
                            <TagInput
                                label="Product IDs"
                                name="relatedProducts"
                                value={form.relatedProducts}
                                onChange={setField}
                                placeholder="68c…, 68d…"
                                hint="Press Enter or comma"
                            />
                        </Section>
                    </div>
                </div>

                {/* Sticky footer */}
                <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#17171a] px-5 py-3.5">
                    <p className="hidden text-xs text-gray-500 sm:block">
                        <span className="text-red-400">*</span> required · Esc to close
                    </p>
                    <div className="ml-auto flex gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={loading}
                            className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading && <Spinner />}
                            {loading
                                ? 'Creating…'
                                : `Create ${isGift ? 'gift card' : 'product'}`}
                        </button>
                    </div>
                </footer>
            </form>
        </div>
    );
}

/**
 * The body only mounts while open, so state resets automatically on every
 * open and nothing renders (or runs) while the modal is closed.
 */
export default function AddProductModal({ open, onClose, onCreated }) {
    if (!open) return null;
    return <ModalBody onClose={onClose} onCreated={onCreated} />;
}