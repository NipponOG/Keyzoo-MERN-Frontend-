
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import adminFetch from "@/lib/adminFetch";

/* --------------------------------------------------
   Constants
-------------------------------------------------- */

const ENDPOINT = "/admin/category-tiles";

const EMPTY_FORM = {
    name: "",
    label: "",
    link: "",
    colors: ["#7b1fa2", "#e0448a"],
    icon: "gift",
    status: "draft",
    sortOrder: "0",
};

const ALLOWED_ICONS = ["gift", "key", "loop", "bolt"];

const DEFAULT_TILES = [
    {
        name: "Gift Cards",
        label: "Shop",
        link: "/gift-cards",
        colors: ["#7b1fa2", "#e0448a"],
        icon: "gift",
    },
    {
        name: "Random Game Keys",
        label: "Games",
        link: "/random-game-keys",
        colors: ["#6b4a0c", "#17120a"],
        icon: "key",
    },
    {
        name: "Subscriptions",
        label: "Monthly",
        link: "/subscriptions",
        colors: ["#0f7a3b", "#06381d"],
        icon: "loop",
    },
    {
        name: "Top-ups",
        label: "Instant",
        link: "/top-ups",
        colors: ["#1565d8", "#0a2c6b"],
        icon: "bolt",
    },
];

const ICON_PATHS = {
    gift: "M25 45h80v65H25zM18 30h94v18H18zM65 30v80M65 30C35 30 38 5 52 10s13 20 13 20 0-15 14-20 18 20-14 20",
    key: "M21 55a24 24 0 1048 0a24 24 0 10-48 0M62 72l45 45M88 98l14-14M100 110l12-12",
    loop: "M30 60a36 36 0 0165-18M100 20v25H75M100 70a36 36 0 01-65 18M30 110V85h25",
    bolt: "M72 12L30 74h30l-8 44 48-66H68z",
};

const FOCUS =
    "outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70";

const INPUT =
    `w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-2.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-indigo-500/60 ${FOCUS}`;

const BTN =
    `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`;

const BTN_PRIMARY =
    `${BTN} bg-indigo-500 text-white hover:bg-indigo-600`;

const BTN_GHOST =
    `${BTN} border border-white/10 text-gray-300 hover:bg-white/5`;

const ICON_BTN =
    `inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30 ${FOCUS}`;

const FILTERS = [
    ["all", "All"],
    ["published", "Published"],
    ["draft", "Drafts"],
];

const byOrder = (list) =>
    [...list].sort(
        (a, b) =>
            (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
    );

function Icon({ name, size = 18 }) {
    const paths = {
        plus: "M12 5v14M5 12h14",
        edit: "M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z",
        trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
        close: "M6 6l12 12M18 6L6 18",
        up: "M6 15l6-6 6 6",
        down: "M6 9l6 6 6-6",
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={paths[name]} />
        </svg>
    );
}

/* --------------------------------------------------
   Helpers
-------------------------------------------------- */

function fromTile(tile) {
    return {
        name: tile.name || "",
        label: tile.label || "",
        link: tile.link || "",
        colors: Array.isArray(tile.colors)
            ? [...tile.colors]
            : [...EMPTY_FORM.colors],
        icon: tile.icon || "gift",
        status: tile.status || "draft",
        sortOrder: String(tile.sortOrder ?? 0),
    };
}

function validate(form) {
    const errors = {};

    if (!form.name.trim()) {
        errors.name = "Enter a tile name.";
    }

    if (!form.label.trim()) {
        errors.label = "Enter a tile label.";
    }

    if (!form.link.trim()) {
        errors.link = "Enter a destination link.";
    } else if (
        !/^(\/|#|https?:\/\/)/.test(form.link.trim())
    ) {
        errors.link =
            "Use an internal path beginning with / or a valid URL.";
    }

    if (
        !Array.isArray(form.colors) ||
        form.colors.length !== 2 ||
        form.colors.some(
            (color) =>
                typeof color !== "string" ||
                !/^#[0-9a-fA-F]{6}$/.test(color)
        )
    ) {
        errors.colors = "Choose two valid hex colors.";
    }

    if (!ALLOWED_ICONS.includes(form.icon)) {
        errors.icon = "Choose a valid icon.";
    }

    const order = Number(form.sortOrder);

    if (!Number.isInteger(order) || order < 0) {
        errors.sortOrder = "Enter a whole number, 0 or higher.";
    }

    return errors;
}

function toPayload(form) {
    return {
        name: form.name.trim(),
        label: form.label.trim(),
        link: form.link.trim(),
        colors: form.colors.map((color) => color.trim()),
        icon: form.icon,
        status: form.status,
        sortOrder: Math.trunc(Number(form.sortOrder)),
    };
}

/* --------------------------------------------------
   Tile preview
-------------------------------------------------- */

const TilePreview = memo(function TilePreview({
    name,
    label,
    colors,
    icon,
}) {
    return (
        <div className="rounded-xl border border-white/10 bg-[#101010] p-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                Live preview
            </p>

            <div className="mx-auto w-full max-w-[280px]">
                <div
                    className="relative flex min-h-[145px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-4 shadow-lg transition"
                    style={{
                        background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
                    }}
                >
                    <span className="relative z-10 text-sm font-bold text-white">
                        {name || "Tile name"}
                    </span>

                    <svg
                        viewBox="0 0 130 130"
                        className="absolute right-2 top-1/2 h-28 w-28 -translate-y-1/2 text-white/25"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d={ICON_PATHS[icon] || ICON_PATHS.gift} />
                    </svg>

                    <span className="relative z-10 self-start rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                        {label || "Label"}
                    </span>
                </div>
            </div>
        </div>
    );
});

/* --------------------------------------------------
   Editor
-------------------------------------------------- */

function TileEditor({ tile, defaultOrder, onSave, onClose }) {
    const [form, setForm] = useState(() =>
        tile
            ? fromTile(tile)
            : {
                ...EMPTY_FORM,
                colors: [...EMPTY_FORM.colors],
                sortOrder: String(defaultOrder),
            }
    );

    const initialForm = useRef(form);
    const dialogRef = useRef(null);
    const closeRef = useRef(null);

    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [discarding, setDiscarding] = useState(false);

    const dirty = Object.keys(form).some((key) => {
        if (key === "colors") {
            return (
                form.colors[0] !== initialForm.current.colors[0] ||
                form.colors[1] !== initialForm.current.colors[1]
            );
        }

        return form[key] !== initialForm.current[key];
    });

    const requestClose = () => {
        if (dirty && !saving) {
            setDiscarding(true);
        } else if (!saving) {
            onClose();
        }
    };

    closeRef.current = requestClose;

    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const onKey = (event) => {
            if (event.key === "Escape") {
                closeRef.current?.();
            }
        };

        window.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener("keydown", onKey);
        };
    }, []);

    const setField = (name, value) => {
        setForm((prev) => ({ ...prev, [name]: value }));

        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: undefined,
            }));
        }
    };

    const setColor = (index, value) => {
        setForm((prev) => {
            const colors = [...prev.colors];
            colors[index] = value;

            return { ...prev, colors };
        });

        if (errors.colors) {
            setErrors((prev) => ({
                ...prev,
                colors: undefined,
            }));
        }
    };

    const submit = async (event) => {
        event.preventDefault();

        const found = validate(form);
        setErrors(found);

        if (Object.keys(found).length > 0) {
            requestAnimationFrame(() => {
                dialogRef.current
                    ?.querySelector("[data-invalid='true']")
                    ?.scrollIntoView({
                        block: "center",
                        behavior: "smooth",
                    });
            });

            return;
        }

        setSaving(true);
        setSaveError("");

        try {
            await onSave(toPayload(form), tile?._id);
        } catch (error) {
            setSaveError(
                error?.message || "Couldn't save the category tile."
            );
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4">
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-tile-editor-title"
                tabIndex={-1}
                className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#181818] shadow-2xl outline-none sm:rounded-2xl"
            >
                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
                    <div>
                        <h2
                            id="category-tile-editor-title"
                            className="text-lg font-semibold text-white"
                        >
                            {tile ? "Edit category tile" : "Add category tile"}
                        </h2>

                        <p className="mt-0.5 text-sm text-gray-500">
                            Configure how this tile appears on your homepage.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={requestClose}
                        aria-label="Close"
                        className={ICON_BTN}
                    >
                        <Icon name="close" />
                    </button>
                </div>

                <form
                    onSubmit={submit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5">
                        <TilePreview
                            name={form.name}
                            label={form.label}
                            colors={form.colors}
                            icon={form.icon}
                        />

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">
                                Tile details
                            </h3>

                            <div className="space-y-4">
                                <div data-invalid={errors.name ? "true" : undefined}>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-300">
                                        Tile name
                                    </label>

                                    <input
                                        value={form.name}
                                        onChange={(e) =>
                                            setField("name", e.target.value)
                                        }
                                        placeholder="Gift Cards"
                                        className={`${INPUT} ${errors.name ? "border-red-500/50" : ""}`}
                                    />

                                    {errors.name && (
                                        <p className="mt-1.5 text-xs text-red-400">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div data-invalid={errors.label ? "true" : undefined}>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-300">
                                            Small label
                                        </label>

                                        <input
                                            value={form.label}
                                            onChange={(e) =>
                                                setField("label", e.target.value)
                                            }
                                            placeholder="Shop"
                                            className={INPUT}
                                        />

                                        {errors.label && (
                                            <p className="mt-1.5 text-xs text-red-400">
                                                {errors.label}
                                            </p>
                                        )}
                                    </div>

                                    <div data-invalid={errors.link ? "true" : undefined}>
                                        <label className="mb-1.5 block text-sm font-medium text-gray-300">
                                            Destination link
                                        </label>

                                        <input
                                            value={form.link}
                                            onChange={(e) =>
                                                setField("link", e.target.value)
                                            }
                                            placeholder="/gift-cards"
                                            className={INPUT}
                                        />

                                        {errors.link && (
                                            <p className="mt-1.5 text-xs text-red-400">
                                                {errors.link}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">
                                Gradient colors
                            </h3>

                            <div className="grid gap-4 sm:grid-cols-2">
                                {form.colors.map((color, index) => (
                                    <div key={index}>
                                        <label className="mb-2 block text-sm text-gray-300">
                                            {index === 0
                                                ? "First color"
                                                : "Second color"}
                                        </label>

                                        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#202020] p-2">
                                            <input
                                                type="color"
                                                value={color}
                                                onChange={(e) =>
                                                    setColor(index, e.target.value)
                                                }
                                                aria-label={`Choose gradient color ${index + 1}`}
                                                className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
                                            />

                                            <input
                                                value={color}
                                                onChange={(e) =>
                                                    setColor(index, e.target.value)
                                                }
                                                className="min-w-0 flex-1 bg-transparent text-sm uppercase text-white outline-none"
                                                maxLength={7}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {errors.colors && (
                                <p className="mt-2 text-xs text-red-400">
                                    {errors.colors}
                                </p>
                            )}
                        </section>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">
                                Icon
                            </h3>

                            <div className="grid grid-cols-4 gap-3">
                                {ALLOWED_ICONS.map((icon) => (
                                    <button
                                        key={icon}
                                        type="button"
                                        aria-pressed={form.icon === icon}
                                        onClick={() => setField("icon", icon)}
                                        className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition ${FOCUS} ${form.icon === icon
                                                ? "border-indigo-400 bg-indigo-500/10 text-white"
                                                : "border-white/10 bg-[#202020] text-gray-400 hover:border-white/20 hover:text-white"
                                            }`}
                                    >
                                        <svg
                                            viewBox="0 0 130 130"
                                            className="h-10 w-10"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d={ICON_PATHS[icon]} />
                                        </svg>

                                        <span className="text-xs capitalize">
                                            {icon}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            {errors.icon && (
                                <p className="mt-2 text-xs text-red-400">
                                    {errors.icon}
                                </p>
                            )}
                        </section>

                        <section>
                            <h3 className="mb-3 text-sm font-semibold text-white">
                                Publishing
                            </h3>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <span className="mb-1.5 block text-sm font-medium text-gray-300">
                                        Status
                                    </span>

                                    <div
                                        role="radiogroup"
                                        aria-label="Status"
                                        className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-[#202020] p-1"
                                    >
                                        {[
                                            ["draft", "Draft"],
                                            ["published", "Published"],
                                        ].map(([value, label]) => (
                                            <button
                                                key={value}
                                                type="button"
                                                role="radio"
                                                aria-checked={form.status === value}
                                                onClick={() =>
                                                    setField("status", value)
                                                }
                                                className={`rounded-lg py-2 text-sm font-medium transition ${FOCUS} ${form.status === value
                                                        ? value === "published"
                                                            ? "bg-emerald-500/15 text-emerald-300"
                                                            : "bg-white/10 text-white"
                                                        : "text-gray-500 hover:text-gray-300"
                                                    }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>

                                    <p className="mt-1.5 text-xs text-gray-500">
                                        Only published tiles appear on the homepage.
                                    </p>
                                </div>

                                <div data-invalid={errors.sortOrder ? "true" : undefined}>
                                    <label className="mb-1.5 block text-sm font-medium text-gray-300">
                                        Position
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={form.sortOrder}
                                        onChange={(e) =>
                                            setField("sortOrder", e.target.value)
                                        }
                                        className={INPUT}
                                    />

                                    <p className="mt-1.5 text-xs text-gray-500">
                                        Lower numbers appear first.
                                    </p>

                                    {errors.sortOrder && (
                                        <p className="mt-1.5 text-xs text-red-400">
                                            {errors.sortOrder}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
                        {discarding ? (
                            <>
                                <p className="text-sm text-gray-300">
                                    Discard your changes?
                                </p>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setDiscarding(false)}
                                        className={BTN_GHOST}
                                    >
                                        Keep editing
                                    </button>

                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className={`${BTN} bg-red-500/90 text-white hover:bg-red-500`}
                                    >
                                        Discard
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p role="alert" className="min-w-0 text-sm text-red-400">
                                    {saveError ||
                                        (Object.values(errors).some(Boolean)
                                            ? "Fix the highlighted fields to continue."
                                            : "")}
                                </p>

                                <div className="ml-auto flex gap-2">
                                    <button
                                        type="button"
                                        disabled={saving}
                                        onClick={requestClose}
                                        className={BTN_GHOST}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className={BTN_PRIMARY}
                                    >
                                        {saving
                                            ? "Saving..."
                                            : tile
                                                ? "Save changes"
                                                : "Add tile"}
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

/* --------------------------------------------------
   List row
-------------------------------------------------- */

const TileRow = memo(function TileRow({
    tile,
    index,
    last,
    canReorder,
    pending,
    onMove,
    onToggle,
    onEdit,
    onDelete,
}) {
    const published = tile.status === "published";

    return (
        <li
            className={`flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#181818] p-3 transition-opacity sm:flex-row sm:items-center ${pending ? "opacity-60" : ""
                }`}
        >
            {canReorder && (
                <div className="flex shrink-0 items-center gap-1 sm:flex-col sm:gap-0">
                    <button
                        type="button"
                        disabled={pending || index === 0}
                        onClick={() => onMove(tile._id, -1)}
                        aria-label={`Move ${tile.name} up`}
                        className={ICON_BTN}
                    >
                        <Icon name="up" />
                    </button>

                    <span className="w-5 text-center text-xs tabular-nums text-gray-500">
                        {index + 1}
                    </span>

                    <button
                        type="button"
                        disabled={pending || last}
                        onClick={() => onMove(tile._id, 1)}
                        aria-label={`Move ${tile.name} down`}
                        className={ICON_BTN}
                    >
                        <Icon name="down" />
                    </button>
                </div>
            )}

            <div
                className="relative flex h-[76px] w-[130px] shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-white/10 p-2.5"
                style={{
                    background: `linear-gradient(135deg, ${tile.colors?.[0] || "#7b1fa2"}, ${tile.colors?.[1] || "#e0448a"})`,
                }}
            >
                <span className="relative z-10 truncate text-xs font-bold text-white">
                    {tile.name}
                </span>

                <svg
                    viewBox="0 0 130 130"
                    className="absolute right-0 top-1/2 h-16 w-16 -translate-y-1/2 text-white/25"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d={ICON_PATHS[tile.icon] || ICON_PATHS.gift} />
                </svg>

                <span className="relative z-10 self-start rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {tile.label}
                </span>
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-medium text-white">
                        {tile.name}
                    </h3>

                    <span className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-gray-400">
                        {tile.icon}
                    </span>
                </div>

                <p className="mt-1 text-sm text-gray-400">
                    {tile.label}
                </p>

                <p className="mt-0.5 truncate text-xs text-gray-600">
                    {tile.link}
                </p>

                <div className="mt-2 flex items-center gap-2">
                    {tile.colors?.map((color, i) => (
                        <span
                            key={i}
                            className="h-4 w-4 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                            title={color}
                        />
                    ))}
                </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                    type="button"
                    role="switch"
                    aria-checked={published}
                    aria-label={`${published ? "Unpublish" : "Publish"} ${tile.name}`}
                    disabled={pending}
                    onClick={() => onToggle(tile)}
                    className={`inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-xs font-medium transition disabled:opacity-50 ${FOCUS} ${published
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-white/5 text-gray-400"
                        }`}
                >
                    <span
                        className={`h-5 w-9 rounded-full p-0.5 transition-colors ${published ? "bg-emerald-500" : "bg-gray-600"
                            }`}
                    >
                        <span
                            className={`block h-4 w-4 rounded-full bg-white transition-transform ${published ? "translate-x-4" : ""
                                }`}
                        />
                    </span>

                    {published ? "Published" : "Draft"}
                </button>

                <button
                    type="button"
                    onClick={() => onEdit(tile)}
                    className={`${BTN_GHOST} !px-3 !py-2`}
                >
                    <Icon name="edit" size={14} />
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => onDelete(tile)}
                    aria-label={`Delete ${tile.name}`}
                    className={`${ICON_BTN} !h-9 !w-9 hover:!bg-red-500/10 hover:!text-red-400`}
                >
                    <Icon name="trash" />
                </button>
            </div>
        </li>
    );
});

/* --------------------------------------------------
   Confirmation dialog
-------------------------------------------------- */

function ConfirmDialog({ title, body, onConfirm, onCancel }) {
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === "Escape") onCancel();
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, [onCancel]);

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="category-confirm-title"
                className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#181818] p-6 shadow-2xl"
            >
                <h2
                    id="category-confirm-title"
                    className="text-lg font-semibold text-white"
                >
                    {title}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                    {body}
                </p>

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        autoFocus
                        onClick={onCancel}
                        className={BTN_GHOST}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`${BTN} bg-red-500/90 text-white hover:bg-red-500`}
                    >
                        Delete tile
                    </button>
                </div>
            </div>
        </div>
    );
}

/* --------------------------------------------------
   Manager
-------------------------------------------------- */

export default function CategoryTilesManager() {
    const [tiles, setTiles] = useState([]);
    const [status, setStatus] = useState("loading");
    const [loadError, setLoadError] = useState("");
    const [filter, setFilter] = useState("all");
    const [editor, setEditor] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [pending, setPending] = useState(() => new Set());
    const [toast, setToast] = useState(null);

    const toastTimer = useRef(null);
    const tilesRef = useRef(tiles);
    tilesRef.current = tiles;

    const showToast = useCallback((message, kind = "success") => {
        clearTimeout(toastTimer.current);

        setToast({ message, kind });

        toastTimer.current = setTimeout(
            () => setToast(null),
            kind === "error" ? 6000 : 3000
        );
    }, []);

    useEffect(
        () => () => clearTimeout(toastTimer.current),
        []
    );

    const setBusy = useCallback((id, on) => {
        setPending((prev) => {
            const next = new Set(prev);

            if (on) next.add(id);
            else next.delete(id);

            return next;
        });
    }, []);

    /* Load */

    const load = useCallback(async () => {
        setStatus("loading");
        setLoadError("");

        try {
            const response = await adminFetch(ENDPOINT);

            setTiles(byOrder(response?.data || []));
            setStatus("ready");
        } catch (error) {
            setLoadError(
                error?.message || "Couldn't load category tiles."
            );
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    /* Update */

    const patchTile = useCallback(
        async (id, patch, doneMessage) => {
            const before = tilesRef.current;

            setTiles((list) =>
                list.map((tile) =>
                    tile._id === id
                        ? { ...tile, ...patch }
                        : tile
                )
            );

            setBusy(id, true);

            try {
                const response = await adminFetch(`${ENDPOINT}/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(patch),
                });

                if (response?.data) {
                    setTiles((list) =>
                        byOrder(
                            list.map((tile) =>
                                tile._id === id
                                    ? response.data
                                    : tile
                            )
                        )
                    );
                }

                if (doneMessage) showToast(doneMessage);
            } catch (error) {
                setTiles(before);

                showToast(
                    error?.message || "Couldn't update the tile.",
                    "error"
                );
            } finally {
                setBusy(id, false);
            }
        },
        [setBusy, showToast]
    );

    const togglePublish = useCallback(
        (tile) => {
            const publishing = tile.status !== "published";

            patchTile(
                tile._id,
                {
                    status: publishing ? "published" : "draft",
                },
                publishing ? "Tile published" : "Tile unpublished"
            );
        },
        [patchTile]
    );

    /* Reorder */

    const moveTile = useCallback(
        async (id, direction) => {
            const before = tilesRef.current;
            const from = before.findIndex((tile) => tile._id === id);
            const to = from + direction;

            if (from < 0 || to < 0 || to >= before.length) {
                return;
            }

            const next = [...before];
            [next[from], next[to]] = [next[to], next[from]];

            const previousOrders = new Map(
                before.map((tile) => [tile._id, tile.sortOrder])
            );

            const renumbered = next.map((tile, index) => ({
                ...tile,
                sortOrder: index,
            }));

            const changed = renumbered.filter(
                (tile) =>
                    previousOrders.get(tile._id) !== tile.sortOrder
            );

            setTiles(renumbered);
            changed.forEach((tile) => setBusy(tile._id, true));

            try {
                await Promise.all(
                    changed.map((tile) =>
                        adminFetch(`${ENDPOINT}/${tile._id}`, {
                            method: "PUT",
                            body: JSON.stringify({
                                sortOrder: tile.sortOrder,
                            }),
                        })
                    )
                );
            } catch (error) {
                setTiles(before);

                showToast(
                    error?.message || "Couldn't change the tile order.",
                    "error"
                );
            } finally {
                changed.forEach((tile) => setBusy(tile._id, false));
            }
        },
        [setBusy, showToast]
    );

    /* Delete */

    const confirmDelete = useCallback(async () => {
        const tile = toDelete;

        if (!tile) return;

        const before = tilesRef.current;

        setToDelete(null);
        setTiles((list) =>
            list.filter((item) => item._id !== tile._id)
        );

        try {
            await adminFetch(`${ENDPOINT}/${tile._id}`, {
                method: "DELETE",
            });

            showToast("Category tile deleted");
        } catch (error) {
            setTiles(before);

            showToast(
                error?.message || "Couldn't delete the tile.",
                "error"
            );
        }
    }, [toDelete, showToast]);

    /* Save */

    const saveTile = useCallback(
        async (payload, id) => {
            const response = await adminFetch(
                id ? `${ENDPOINT}/${id}` : ENDPOINT,
                {
                    method: id ? "PUT" : "POST",
                    body: JSON.stringify(payload),
                }
            );

            const saved = response?.data;

            if (saved?._id) {
                setTiles((list) =>
                    byOrder(
                        id
                            ? list.map((tile) =>
                                tile._id === id ? saved : tile
                            )
                            : [...list, saved]
                    )
                );
            } else {
                await load();
            }

            setEditor(null);
            showToast(id ? "Changes saved" : "Category tile added");
        },
        [load, showToast]
    );

    /* Editor controls */

    const openCreate = useCallback(() => {
        const highest = Math.max(
            -1,
            ...tilesRef.current.map((tile) => tile.sortOrder ?? 0)
        );

        setEditor({
            tile: null,
            defaultOrder: highest + 1,
        });
    }, []);

    const openEdit = useCallback((tile) => {
        setEditor({ tile, defaultOrder: 0 });
    }, []);

    const closeEditor = useCallback(() => {
        setEditor(null);
    }, []);

    const askDelete = useCallback((tile) => {
        setToDelete(tile);
    }, []);

    const cancelDelete = useCallback(() => {
        setToDelete(null);
    }, []);

    /* Derived */

    const counts = useMemo(() => {
        const published = tiles.filter(
            (tile) => tile.status === "published"
        ).length;

        return {
            all: tiles.length,
            published,
            draft: tiles.length - published,
        };
    }, [tiles]);

    const visible = useMemo(
        () =>
            filter === "all"
                ? tiles
                : tiles.filter((tile) => tile.status === filter),
        [tiles, filter]
    );

    const canReorder = filter === "all" && tiles.length > 1;

    /* Render */

    return (
        <div className="mt-8">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-xl font-semibold text-white">
                        Category tiles
                    </h2>

                    <p className="mt-1 max-w-xl text-sm text-gray-500">
                        Manage the category tiles displayed on your homepage.
                        Only published tiles are visible to customers.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreate}
                    className={BTN_PRIMARY}
                >
                    <Icon name="plus" />
                    Add tile
                </button>
            </div>

            {status === "ready" && tiles.length > 0 && (
                <div className="mb-4 flex gap-1.5">
                    {FILTERS.map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={filter === value}
                            onClick={() => setFilter(value)}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${FOCUS} ${filter === value
                                    ? "bg-white/10 text-white"
                                    : "text-gray-500 hover:text-gray-300"
                                }`}
                        >
                            {label}
                            <span className="ml-1.5 text-gray-500">
                                {counts[value]}
                            </span>
                        </button>
                    ))}
                </div>
            )}

            {status === "loading" && (
                <div
                    className="space-y-3"
                    aria-busy="true"
                    aria-label="Loading category tiles"
                >
                    {[0, 1, 2].map((n) => (
                        <div
                            key={n}
                            className="h-[110px] animate-pulse rounded-2xl bg-[#181818] motion-reduce:animate-none"
                        />
                    ))}
                </div>
            )}

            {status === "error" && (
                <div
                    role="alert"
                    className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center"
                >
                    <p className="text-sm text-red-300">
                        {loadError}
                    </p>

                    <button
                        type="button"
                        onClick={load}
                        className={`${BTN_GHOST} mt-4`}
                    >
                        Try again
                    </button>
                </div>
            )}

            {status === "ready" && tiles.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/10 bg-[#181818] p-10 text-center">
                    <p className="font-medium text-white">
                        No category tiles yet
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                        Add a tile and publish it to show it on the homepage.
                    </p>

                    <button
                        type="button"
                        onClick={openCreate}
                        className={`${BTN_PRIMARY} mt-5`}
                    >
                        <Icon name="plus" />
                        Add tile
                    </button>
                </div>
            )}

            {status === "ready" &&
                tiles.length > 0 &&
                visible.length === 0 && (
                    <p className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center text-sm text-gray-500">
                        No {filter === "draft" ? "draft" : "published"} tiles.
                    </p>
                )}

            {status === "ready" && visible.length > 0 && (
                <ul className="space-y-3">
                    {visible.map((tile, index) => (
                        <TileRow
                            key={tile._id}
                            tile={tile}
                            index={index}
                            last={index === visible.length - 1}
                            canReorder={canReorder}
                            pending={pending.has(tile._id)}
                            onMove={moveTile}
                            onToggle={togglePublish}
                            onEdit={openEdit}
                            onDelete={askDelete}
                        />
                    ))}
                </ul>
            )}

            {editor && (
                <TileEditor
                    key={editor.tile?._id ?? "new"}
                    tile={editor.tile}
                    defaultOrder={editor.defaultOrder}
                    onSave={saveTile}
                    onClose={closeEditor}
                />
            )}

            {toDelete && (
                <ConfirmDialog
                    title={`Delete "${toDelete.name}"?`}
                    body="This removes the category tile from the homepage. You can't undo this."
                    onConfirm={confirmDelete}
                    onCancel={cancelDelete}
                />
            )}

            <div
                role="status"
                aria-live="polite"
                className="pointer-events-none fixed inset-x-0 bottom-6 z-[10000] flex justify-center px-4"
            >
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
}
