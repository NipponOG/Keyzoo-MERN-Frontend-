import Head from "next/head";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { memo, useCallback, useEffect, useState } from "react";
import { FiArrowLeft, FiMonitor, FiRefreshCw, FiShield } from "react-icons/fi";
import { startRegistration } from "@simplewebauthn/browser";
import adminFetch from "@/lib/adminFetch";

const LoginLocationMap = dynamic(() => import("@/components/admin/LoginLocationMap"), {
    ssr: false,
    loading: () => <p className="mt-3 text-xs text-gray-500">Loading map…</p>,
});

const card = "rounded-2xl border border-white/10 bg-[#1b1b1b] p-5 sm:p-6";
const field = "rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none";
const ghost = "inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 disabled:opacity-50";
const primary = "rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40";
const danger = "rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50";

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
const formatDate = (v) => (v && !Number.isNaN(Date.parse(v)) ? dateFormat.format(new Date(v)) : "Not available");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const effectDef = (label, description, startMonth, startDay, endMonth, endDay) => ({
    label,
    description,
    schedule: { startMonth, startDay, endMonth, endDay, timezone: "Asia/Kolkata" },
});

const EFFECTS = {
    snowfall: effectDef("Snowfall", "Falling snow with accumulation and cursor melting.", 12, 1, 1, 7),
    halloween: effectDef("Halloween", "Floating bats, ghosts and pumpkins.", 10, 20, 11, 2),
    christmas: effectDef("Christmas Decorations", "Festive visuals for Christmas.", 12, 15, 12, 26),
    "new-year": effectDef("New Year", "New Year celebration effects.", 12, 27, 1, 7),
    diwali: effectDef("Diwali", "Festive Diwali visuals.", 10, 15, 11, 15),
    valentines: effectDef("Valentine's Day", "Valentine's Day decorations.", 2, 7, 2, 15),
};

const pickAdmin = (r) => r?.user || null;
const pickLogins = (r) => r?.logins || [];
const pickPasskeys = (r) => r?.passkeys || [];
const pickSeasonal = (r) => {
    if (!r?.success) throw new Error("Unable to load or save seasonal settings.");
    return { enabled: r.data?.enabled === true, effects: Array.isArray(r.data?.effects) ? r.data.effects : [] };
};

function useResource(url, pick) {
    const [state, setState] = useState({ data: null, loading: true, error: "" });

    const reload = useCallback(async () => {
        setState((s) => ({ ...s, loading: true, error: "" }));
        try {
            const data = pick(await adminFetch(url));
            setState({ data, loading: false, error: "" });
        } catch (err) {
            setState((s) => ({ ...s, loading: false, error: err?.message || "Unable to load." }));
        }
    }, [url, pick]);

    useEffect(() => {
        reload();
    }, [reload]);

    const setData = useCallback((data) => setState((s) => ({ ...s, data })), []);

    return { ...state, reload, setData };
}

function Panel({ title, resource, onRefresh = resource.reload, children }) {
    const { data, loading, error } = resource;
    return (
        <section className={card}>
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">{title}</h2>
                <button type="button" onClick={onRefresh} disabled={loading} className={ghost}>
                    <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
                </button>
            </div>
            {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
            {data ? children : loading && <div className="h-40 animate-pulse rounded-xl bg-white/5" />}
        </section>
    );
}

function Toggle({ label, checked, onChange }) {
    return (
        <label className="flex cursor-pointer items-center justify-between gap-4 text-sm text-gray-300">
            {label}
            <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-emerald-500" />
        </label>
    );
}

/* ---------- Profile (always visible) ---------- */

const Profile = memo(function Profile() {
    const { data: admin, loading, error, reload } = useResource("/admin/me", pickAdmin);
    const name = [admin?.firstName, admin?.lastName].filter(Boolean).join(" ") || admin?.username || "Administrator";

    if (loading) return <div className="h-28 animate-pulse rounded-2xl bg-[#1b1b1b]" />;
    if (error) {
        return (
            <div className={card}>
                <p className="mb-3 text-sm text-red-400">{error}</p>
                <button type="button" onClick={reload} className={ghost}>Try again</button>
            </div>
        );
    }

    return (
        <section className={`${card} flex flex-wrap items-center gap-4`}>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/15 text-xl font-bold text-violet-300">
                {name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold">{name}</h2>
                <p className="break-all text-sm text-gray-400">{admin?.email || "Email unavailable"}</p>
                <p className="mt-1 text-xs text-gray-500">Administrator since {formatDate(admin?.createdAt)}</p>
            </div>
            <div className="text-right text-sm">
                <p className={admin?.isBlocked ? "text-red-400" : "text-emerald-400"}>{admin?.isBlocked ? "Blocked" : "Active"}</p>
                <p className="text-gray-400">Two-factor {admin?.twoFactorEnabled ? "on" : "off"}</p>
            </div>
        </section>
    );
});

/* ---------- Login activity ---------- */

function browserName(ua = "") {
    if (!ua) return "Unknown device";
    if (/Edg(A|iOS)?\//.test(ua)) return "Microsoft Edge";
    if (ua.includes("OPR/")) return "Opera";
    if (/Chrome\/|CriOS\//.test(ua)) return "Google Chrome";
    if (/Firefox\/|FxiOS\//.test(ua)) return "Mozilla Firefox";
    if (ua.includes("Safari/")) return "Safari";
    return "Unknown browser";
}

const LoginRow = memo(function LoginRow({ login }) {
    const [showMap, setShowMap] = useState(false);
    const { location, ipAddress } = login;
    const place = [location?.city, location?.region, location?.country].filter(Boolean).join(", ");
    const local = ["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(ipAddress);

    return (
        <li className="py-4">
            <div className="flex gap-3">
                <FiMonitor className="mt-1 shrink-0 text-gray-500" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap justify-between gap-2 text-sm">
                        <p className="font-medium" title={login.userAgent}>{browserName(login.userAgent)}</p>
                        <p className="text-gray-400">{formatDate(login.createdAt)}</p>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        {place || "Location unavailable"}, IP {local ? "localhost" : ipAddress || "unavailable"}, {login.loginMethod || "Password"}
                    </p>
                    {location && (
                        <button type="button" onClick={() => setShowMap((v) => !v)} className="cursor-pointer mt-2 text-xs text-violet-400 hover:underline">
                            {showMap ? "Hide map" : "Show map"}
                        </button>
                    )}
                    {showMap && <LoginLocationMap location={location} />}
                </div>
            </div>
        </li>
    );
});

function Activity() {
    const resource = useResource("/admin/login-activity", pickLogins);
    const [limit, setLimit] = useState(10);
    const logins = resource.data || [];

    return (
        <Panel title="Recent sign-ins" resource={resource}>
            {logins.length === 0 && <p className="text-sm text-gray-500">No sign-ins recorded yet.</p>}
            <ul className="divide-y divide-white/5">
                {logins.slice(0, limit).map((l) => <LoginRow key={l.id} login={l} />)}
            </ul>
            {logins.length > limit && (
                <button type="button" onClick={() => setLimit(limit + 10)} className={ghost}>Show more</button>
            )}
        </Panel>
    );
}

/* ---------- Passkeys ---------- */

function Passkeys() {
    const resource = useResource("/admin/passkeys", pickPasskeys);
    const [busy, setBusy] = useState("");
    const [notice, setNotice] = useState({ text: "", bad: false });

    const run = async (id, task, success) => {
        setBusy(id);
        setNotice({ text: "", bad: false });
        try {
            await task();
            setNotice({ text: success, bad: false });
            await resource.reload();
        } catch (err) {
            const text = err?.name === "NotAllowedError" ? "Passkey registration was cancelled or not allowed." : err?.message || "Something went wrong.";
            setNotice({ text, bad: true });
        } finally {
            setBusy("");
        }
    };

    const register = () =>
        run("new", async () => {
            const res = await adminFetch("/admin/passkeys/register/options", { method: "POST", body: JSON.stringify({}) });
            if (!res?.options) throw new Error("Unable to get passkey registration options.");
            const credential = await startRegistration({ optionsJSON: res.options });
            const check = await adminFetch("/admin/passkeys/register/verify", {
                method: "POST",
                body: JSON.stringify({ response: credential, name: "Keyzoo Admin Passkey" }),
            });
            if (!check?.verified) throw new Error("Passkey verification failed.");
        }, "Passkey registered.");

    const remove = (key) => {
        if (!window.confirm(`Remove "${key.name || "My passkey"}"? This device will no longer be able to sign in with it.`)) return;
        run(key.id, async () => {
            const res = await adminFetch(`/admin/passkeys/${encodeURIComponent(key.id)}`, { method: "DELETE" });
            if (!res?.success || !res?.removed) throw new Error("The passkey could not be removed.");
        }, "Passkey removed.");
    };

    return (
        <Panel title="Passkeys" resource={resource}>
            {resource.data?.length === 0 && <p className="text-sm text-gray-500">No passkeys yet. Register one to sign in without a password.</p>}
            <ul className="divide-y divide-white/5">
                {resource.data?.map((key) => (
                    <li key={key.id} className="flex items-start gap-3 py-4">
                        <FiShield className="mt-1 shrink-0 text-emerald-400" />
                        <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-medium">{key.name || "My passkey"}</p>
                            <p className="mt-1 text-xs text-gray-500">
                                {key.deviceType || "Unknown device type"}, {key.backedUp ? "backup eligible" : "backup not reported"}
                            </p>
                            <p className="text-xs text-gray-500">Registered {formatDate(key.createdAt)}. Last used: {formatDate(key.lastUsedAt)}.</p>
                        </div>
                        <button type="button" onClick={() => remove(key)} disabled={!!busy} className={danger}>
                            {busy === key.id ? "Removing…" : "Remove"}
                        </button>
                    </li>
                ))}
            </ul>
            {notice.text && <p role="status" className={`mb-3 text-sm ${notice.bad ? "text-red-400" : "text-emerald-400"}`}>{notice.text}</p>}
            <button type="button" onClick={register} disabled={!!busy} className={primary}>
                {busy === "new" ? "Registering…" : "Register passkey"}
            </button>
        </Panel>
    );
}

/* ---------- Seasonal effects ---------- */

function DateField({ label, month, day, onMonth, onDay }) {
    const maxDay = new Date(2024, month, 0).getDate(); // leap year, so 29 Feb is allowed
    return (
        <fieldset>
            <legend className="mb-1 text-xs text-gray-400">{label}</legend>
            <div className="flex gap-2">
                <input type="number" min="1" max={maxDay} aria-label={`${label} day`} value={day || ""}
                    onChange={(e) => onDay(Math.min(Number(e.target.value), maxDay))} className={`${field} w-20`} />
                <select aria-label={`${label} month`} value={month} onChange={(e) => onMonth(Number(e.target.value))} className={`${field} min-w-0 flex-1`}>
                    {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                </select>
            </div>
        </fieldset>
    );
}

const Effect = memo(function Effect({ effect, onChange, onRemove }) {
    const info = EFFECTS[effect.key] || { label: effect.key, description: "Custom seasonal effect." };
    const schedule = effect.schedule || {};
    const settings = effect.settings || {};
    const set = (patch) => onChange(effect.key, patch);
    const setSchedule = (patch) => set({ schedule: { ...schedule, ...patch } });
    const setSetting = (patch) => set({ settings: { ...settings, ...patch } });
    const automatic = (effect.mode || "automatic") === "automatic";

    return (
        <article className="space-y-4 rounded-xl border border-white/10 p-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="font-semibold">{info.label}</h3>
                    <p className="text-xs text-gray-500">{info.description}</p>
                </div>
                <button type="button" className={danger} onClick={() => window.confirm(`Remove ${info.label} configuration?`) && onRemove(effect.key)}>
                    Remove
                </button>
            </div>
            <Toggle label="Enable this effect" checked={effect.enabled === true} onChange={(enabled) => set({ enabled })} />
            <label className="flex items-center justify-between gap-3 text-sm text-gray-300">
                Activation
                <select value={effect.mode || "automatic"} onChange={(e) => set({ mode: e.target.value })} className={field}>
                    <option value="automatic">On a schedule</option>
                    <option value="manual">Manual (ignores dates)</option>
                </select>
            </label>
            {automatic && (
                <div className="grid gap-3 sm:grid-cols-2">
                    <DateField label="Starts" month={schedule.startMonth ?? 12} day={schedule.startDay}
                        onMonth={(startMonth) => setSchedule({ startMonth })} onDay={(startDay) => setSchedule({ startDay })} />
                    <DateField label="Ends" month={schedule.endMonth ?? 1} day={schedule.endDay}
                        onMonth={(endMonth) => setSchedule({ endMonth })} onDay={(endDay) => setSchedule({ endDay })} />
                    <label className="text-xs text-gray-400 sm:col-span-2">
                        Timezone
                        <input value={schedule.timezone ?? "Asia/Kolkata"} onChange={(e) => setSchedule({ timezone: e.target.value })} className={`${field} mt-1 w-full`} />
                    </label>
                </div>
            )}
            {effect.key === "snowfall" && (
                <div className="space-y-3 border-t border-white/5 pt-4">
                    {[["density", "Snow density", 10, 200, 10, 100], ["pileHeight", "Snow accumulation", 0, 30, 1, 12]].map(([key, label, min, max, step, fallback]) => (
                        <label key={key} className="block text-sm text-gray-300">
                            {label}: {settings[key] ?? fallback}{key === "density" && "%"}
                            <input type="range" min={min} max={max} step={step} value={settings[key] ?? fallback}
                                onChange={(e) => setSetting({ [key]: Number(e.target.value) })} className="w-full accent-sky-500" />
                        </label>
                    ))}
                    <Toggle label="Cursor melting" checked={settings.cursorMelting !== false} onChange={(cursorMelting) => setSetting({ cursorMelting })} />
                    <Toggle label="Wind" checked={settings.wind !== false} onChange={(wind) => setSetting({ wind })} />
                </div>
            )}
        </article>
    );
});

function Seasonal() {
    const resource = useResource("/seasonal-effects/admin", pickSeasonal);
    const [draft, setDraft] = useState(null);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState({ text: "", bad: false });
    const router = useRouter();

    useEffect(() => setDraft(resource.data), [resource.data]);

    const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(resource.data);

    // Warn before unsaved changes are lost (tab close or in-app navigation)
    useEffect(() => {
        if (!dirty) return;
        const beforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = "";
        };
        const routeChange = () => {
            if (window.confirm("Leave without saving your seasonal settings?")) return;
            router.events.emit("routeChangeError");
            throw "Navigation cancelled"; // the Pages Router's way to stop a route change
        };
        window.addEventListener("beforeunload", beforeUnload);
        router.events.on("routeChangeStart", routeChange);
        return () => {
            window.removeEventListener("beforeunload", beforeUnload);
            router.events.off("routeChangeStart", routeChange);
        };
    }, [dirty, router.events]);

    const change = useCallback((key, patch) => {
        setDraft((d) => ({ ...d, effects: d.effects.map((e) => (e.key === key ? { ...e, ...patch } : e)) }));
    }, []);
    const remove = useCallback((key) => {
        setDraft((d) => ({ ...d, effects: d.effects.filter((e) => e.key !== key) }));
    }, []);

    const add = (key) => {
        if (!key) return;
        const settings = key === "snowfall" ? { density: 100, pileHeight: 12, cursorMelting: true, wind: true } : {};
        const effect = { key, enabled: false, mode: "automatic", schedule: { ...EFFECTS[key].schedule }, settings };
        setDraft((d) => ({ ...d, effects: [...d.effects, effect] }));
    };

    const save = async () => {
        setSaving(true);
        setNotice({ text: "", bad: false });
        try {
            const saved = pickSeasonal(await adminFetch("/seasonal-effects/admin", { method: "PUT", body: JSON.stringify(draft) }));
            resource.setData(saved);
            setNotice({ text: "Seasonal settings saved.", bad: false });
        } catch (err) {
            setNotice({ text: err?.message || "Unable to save seasonal settings.", bad: true });
        } finally {
            setSaving(false);
        }
    };

    const refresh = () => {
        if (dirty && !window.confirm("Discard your unsaved changes?")) return;
        setNotice({ text: "", bad: false });
        resource.reload();
    };

    return (
        <Panel title="Seasonal effects" resource={resource} onRefresh={refresh}>
            {draft && (
                <fieldset disabled={saving || resource.loading} className="space-y-4">
                    <Toggle label="All seasonal effects (master switch)" checked={draft.enabled} onChange={(enabled) => setDraft({ ...draft, enabled })} />
                    <select value="" onChange={(e) => add(e.target.value)} aria-label="Add an effect" className={`${field} w-full`}>
                        <option value="">Add an effect…</option>
                        {Object.entries(EFFECTS)
                            .filter(([key]) => !draft.effects.some((e) => e.key === key))
                            .map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                    {draft.effects.length === 0 && <p className="text-sm text-gray-500">No effects yet. Add one from the list.</p>}
                    <div className="grid items-start gap-4 lg:grid-cols-2">
                        {draft.effects.map((e) => <Effect key={e.key} effect={e} onChange={change} onRemove={remove} />)}
                    </div>
                    <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#1b1b1b] py-3">
                        <p role="status" className={`text-sm ${notice.bad ? "text-red-400" : "text-gray-400"}`}>
                            {notice.bad ? notice.text : dirty ? "You have unsaved changes." : notice.text || "All changes saved."}
                        </p>
                        <button type="button" onClick={save} disabled={!dirty} className={primary}>
                            {saving ? "Saving…" : "Save changes"}
                        </button>
                    </div>
                </fieldset>
            )}
        </Panel>
    );
}

/* ---------- Page ---------- */

const TABS = [
    ["activity", "Sign-ins", Activity],
    ["passkeys", "Passkeys", Passkeys],
    ["seasonal", "Seasonal effects", Seasonal],
];

export default function AdminSettings() {
    const [tab, setTab] = useState("activity");
    const [visited, setVisited] = useState(["activity"]);

    const open = (id) => {
        setTab(id);
        setVisited((v) => (v.includes(id) ? v : [...v, id]));
    };

    return (
        <>
            <Head>
                <title>Admin Settings | Keyzoo</title>
                <meta name="description" content="Manage your Keyzoo admin account and security." />
            </Head>
            <main className="min-h-screen p-4 text-white sm:p-6 lg:p-8">
                <div className="mx-auto max-w-5xl space-y-5">
                    <header>
                        <Link href="/admin/dashboard" className="mb-3 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
                            <FiArrowLeft /> Back to dashboard
                        </Link>
                        <h1 className="text-3xl font-bold">Settings</h1>
                    </header>

                    <Profile />

                    <nav role="tablist" className="flex gap-1 overflow-x-auto border-b border-white/10">
                        {TABS.map(([id, label]) => (
                            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => open(id)}
                                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium cursor-pointer ${tab === id ? "border-violet-500 text-white" : "border-transparent text-gray-400 hover:text-white"}`}>
                                {label}
                            </button>
                        ))}
                    </nav>

                    {/* A tab loads on first visit, then stays mounted so edits are kept */}
                    {TABS.map(([id, , Content]) =>
                        visited.includes(id) ? (
                            <div key={id} role="tabpanel" hidden={tab !== id}>
                                <Content />
                            </div>
                        ) : null
                    )}
                </div>
            </main>
        </>
    );
}