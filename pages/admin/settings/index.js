
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
    FiArrowLeft,
    FiShield,
    FiUser,
    FiClock,
    FiMapPin,
    FiMonitor,
    FiRefreshCw,
} from "react-icons/fi";
import adminFetch from "@/lib/adminFetch";
import { startRegistration } from "@simplewebauthn/browser";
import dynamic from "next/dynamic";

const LoginLocationMap = dynamic(
    () => import("@/components/admin/LoginLocationMap"),
    { ssr: false }
);

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function getBrowserLabel(userAgent) {
    if (!userAgent) return "Unknown device";

    if (userAgent.includes("Edg/")) return "Microsoft Edge";
    if (userAgent.includes("Chrome/")) return "Google Chrome";
    if (userAgent.includes("Firefox/")) return "Mozilla Firefox";
    if (userAgent.includes("Safari/")) return "Safari";

    return "Unknown browser";
}

export default function AdminSettings() {

    const [admin, setAdmin] = useState(null);
    const [logins, setLogins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [passkeyLoading, setPasskeyLoading] = useState(false);
    const [passkeyMessage, setPasskeyMessage] = useState("");
    const [passkeyError, setPasskeyError] = useState("");

    const [passkeys, setPasskeys] = useState([]);
    const [passkeysLoading, setPasskeysLoading] = useState(false);

    const [removingPasskeyId, setRemovingPasskeyId] = useState("");
    const [passkeyActionError, setPasskeyActionError] = useState("");


    // Seasonal Effects Manager
    const [seasonalConfig, setSeasonalConfig] = useState({
        enabled: false,
        effects: [],
    });

    const [seasonalLoading, setSeasonalLoading] = useState(false);
    const [seasonalSaving, setSeasonalSaving] = useState(false);
    const [seasonalError, setSeasonalError] = useState("");
    const [seasonalMessage, setSeasonalMessage] = useState("");
    const [newSeasonalEffectKey, setNewSeasonalEffectKey] = useState("");


    const fetchSettings = async () => {
        try {
            setLoading(true);
            setError("");

            const [meResponse, activityResponse] = await Promise.all([
                adminFetch("/admin/me"),
                adminFetch("/admin/login-activity"),
            ]);

            setAdmin(meResponse?.user || null);
            setLogins(activityResponse?.logins || []);
        } catch (err) {
            setError(
                err?.message || "Unable to load admin settings."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchPasskeys = async () => {
        try {
            setPasskeysLoading(true);

            const response = await adminFetch("/admin/passkeys");

            setPasskeys(response?.passkeys || []);
        } catch (err) {
            console.error("Failed to load admin passkeys:", err);
        } finally {
            setPasskeysLoading(false);
        }
    };

    const fetchSeasonalConfig = async () => {
        try {
            setSeasonalLoading(true);
            setSeasonalError("");

            const response = await adminFetch(
                "/seasonal-effects/admin"
            );

            if (!response?.success) {
                throw new Error(
                    "Unable to load seasonal effects configuration."
                );
            }

            setSeasonalConfig({
                enabled: response.data?.enabled === true,
                effects: Array.isArray(response.data?.effects)
                    ? response.data.effects
                    : [],
            });
        } catch (err) {
            setSeasonalError(
                err?.message || "Unable to load seasonal settings."
            );
        } finally {
            setSeasonalLoading(false);
        }
    };

    const saveSeasonalConfig = async () => {
        try {
            setSeasonalSaving(true);
            setSeasonalError("");
            setSeasonalMessage("");

            const response = await adminFetch(
                "/seasonal-effects/admin",
                {
                    method: "PUT",
                    body: JSON.stringify(seasonalConfig),
                }
            );

            if (!response?.success) {
                throw new Error(
                    "Unable to save seasonal effects configuration."
                );
            }

            setSeasonalConfig({
                enabled: response.data?.enabled === true,
                effects: Array.isArray(response.data?.effects)
                    ? response.data.effects
                    : [],
            });

            setSeasonalMessage(
                "Seasonal effects settings saved successfully."
            );
        } catch (err) {
            setSeasonalError(
                err?.message || "Unable to save seasonal settings."
            );
        } finally {
            setSeasonalSaving(false);
        }
    };


    const availableSeasonalEffects = [
        {
            key: "snowfall",
            label: "Snowfall",
            description: "Falling snow with accumulation and cursor melting.",
        },
        {
            key: "halloween",
            label: "Halloween",
            description: "Floating bats, ghosts and pumpkins.",
        },
        {
            key: "christmas",
            label: "Christmas Decorations",
            description: "Christmas-themed decorations and festive visuals.",
        },
        {
            key: "new-year",
            label: "New Year",
            description: "New Year celebration effects.",
        },
        {
            key: "diwali",
            label: "Diwali",
            description: "Festive Diwali visual effects.",
        },
        {
            key: "valentines",
            label: "Valentine's Day",
            description: "Valentine's Day themed decorations.",
        },
    ];

    const addSeasonalEffect = (key) => {
        const alreadyExists = seasonalConfig.effects.some(
            (effect) => effect.key === key
        );

        if (alreadyExists) return;

        const defaultSchedules = {
            snowfall: {
                startMonth: 12,
                startDay: 1,
                endMonth: 1,
                endDay: 7,
                timezone: "Asia/Kolkata",
            },
            halloween: {
                startMonth: 10,
                startDay: 20,
                endMonth: 11,
                endDay: 2,
                timezone: "Asia/Kolkata",
            },
            christmas: {
                startMonth: 12,
                startDay: 15,
                endMonth: 12,
                endDay: 26,
                timezone: "Asia/Kolkata",
            },
            "new-year": {
                startMonth: 12,
                startDay: 27,
                endMonth: 1,
                endDay: 7,
                timezone: "Asia/Kolkata",
            },
            diwali: {
                startMonth: 10,
                startDay: 15,
                endMonth: 11,
                endDay: 15,
                timezone: "Asia/Kolkata",
            },
            valentines: {
                startMonth: 2,
                startDay: 7,
                endMonth: 2,
                endDay: 15,
                timezone: "Asia/Kolkata",
            },
        };

        const newEffect = {
            key,
            enabled: false,
            mode: "automatic",
            schedule: defaultSchedules[key],
            settings:
                key === "snowfall"
                    ? {
                        density: 100,
                        pileHeight: 12,
                        cursorMelting: true,
                        wind: true,
                    }
                    : {},
        };

        setSeasonalConfig((current) => ({
            ...current,
            effects: [...current.effects, newEffect],
        }));
    };

    const removeSeasonalEffect = (key) => {
        setSeasonalConfig((current) => ({
            ...current,
            effects: current.effects.filter(
                (effect) => effect.key !== key
            ),
        }));
    };

    const updateSeasonalEffect = (key, updates) => {
        setSeasonalConfig((current) => ({
            ...current,
            effects: current.effects.map((effect) => {
                if (effect.key !== key) return effect;

                return {
                    ...effect,
                    ...updates,
                    schedule: updates.schedule
                        ? {
                            ...effect.schedule,
                            ...updates.schedule,
                        }
                        : effect.schedule,
                    settings: updates.settings
                        ? {
                            ...effect.settings,
                            ...updates.settings,
                        }
                        : effect.settings,
                };
            }),
        }));
    };

    const removePasskey = async (passkey) => {
        const confirmed = window.confirm(
            `Remove "${passkey.name || "My passkey"}"? This device will no longer be able to authenticate with this passkey.`
        );

        if (!confirmed) return;

        setRemovingPasskeyId(passkey.id);
        setPasskeyActionError("");
        setPasskeyError("");
        setPasskeyMessage("");

        try {
            const response = await adminFetch(
                `/admin/passkeys/${encodeURIComponent(passkey.id)}`,
                { method: "DELETE" }
            );

            if (!response?.success || !response?.removed) {
                throw new Error("The passkey could not be removed.");
            }

            setPasskeys((current) =>
                current.filter((item) => item.id !== passkey.id)
            );

            setPasskeyMessage("Passkey removed successfully.");
        } catch (err) {
            setPasskeyActionError(
                err?.message || "Unable to remove this passkey."
            );
        } finally {
            setRemovingPasskeyId("");
        }
    };


    useEffect(() => {
        fetchSettings();
        fetchPasskeys();
        fetchSeasonalConfig();
    }, []);

    const adminName =
        [admin?.firstName, admin?.lastName]
            .filter(Boolean)
            .join(" ") ||
        admin?.username ||
        "Administrator";


    const registerPasskey = async () => {
        setPasskeyLoading(true);
        setPasskeyMessage("");
        setPasskeyError("");

        try {
            // Request registration options from the backend.
            const optionsResponse = await adminFetch(
                "/admin/passkeys/register/options",
                {
                    method: "POST",
                    body: JSON.stringify({}),
                }
            );

            if (!optionsResponse?.options) {
                throw new Error("Unable to get passkey registration options.");
            }

            // Open the browser's passkey creation prompt.
            const credential = await startRegistration({
                optionsJSON: optionsResponse.options,
            });

            // Send the credential to the backend for verification.
            const verificationResponse = await adminFetch(
                "/admin/passkeys/register/verify",
                {
                    method: "POST",
                    body: JSON.stringify({
                        response: credential,
                        name: "Keyzoo Admin Passkey",
                    }),
                }
            );

            if (!verificationResponse?.verified) {
                throw new Error("Passkey verification failed.");
            }

            setPasskeyMessage(
                "Passkey registered successfully on this device."
            );
        } catch (err) {
            if (err?.name === "NotAllowedError") {
                setPasskeyError(
                    "Passkey registration was cancelled or not allowed."
                );
            } else {
                setPasskeyError(
                    err?.message || "Unable to register your passkey."
                );
            }
        } finally {
            setPasskeyLoading(false);
        }
    };


    return (
        <>
            <Head>
                <title>Admin Settings | Keyzoo</title>
                <meta
                    name="description"
                    content="Manage your Keyzoo admin account and security."
                />
            </Head>

            <main className="min-h-screen p-4 text-white sm:p-6 lg:p-8">
                <div className="mx-auto max-w-6xl space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <Link
                                href="/admin/dashboard"
                                className="mb-4 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white"
                            >
                                <FiArrowLeft />
                                Back to dashboard
                            </Link>

                            <h1 className="text-3xl font-bold">
                                Admin Settings
                            </h1>

                            <p className="mt-2 text-sm text-gray-400">
                                Manage your account and review security activity.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={fetchSettings}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1d1d1d] px-4 py-3 text-sm text-gray-300 transition hover:bg-white/5 disabled:opacity-50"
                        >
                            <FiRefreshCw
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </header>

                    {error && (
                        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    {loading && !admin ? (
                        <div className="grid gap-6 lg:grid-cols-2">
                            {[1, 2].map((item) => (
                                <div
                                    key={item}
                                    className="h-64 animate-pulse rounded-2xl border border-white/5 bg-[#1b1b1b]"
                                />
                            ))}
                        </div>
                    ) : (
                        <>
                            <section className="rounded-2xl border border-[#292929] bg-[#1b1b1b] p-6">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                                        <FiUser size={22} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-semibold">
                                            Admin Profile
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            Your current administrator account
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-2xl font-bold text-indigo-300">
                                        {adminName.charAt(0).toUpperCase()}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-xl font-semibold">
                                            {adminName}
                                        </h3>
                                        <p className="mt-1 break-all text-sm text-gray-400">
                                            {admin?.email || "Email unavailable"}
                                        </p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                            <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                                                Administrator
                                            </span>

                                            <span className={`rounded-full border px-3 py-1 text-xs font-medium ${admin?.isBlocked
                                                ? "border-red-500/20 bg-red-500/10 text-red-300"
                                                : "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                                }`}>
                                                {admin?.isBlocked ? "Blocked" : "Active"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-4 border-t border-white/5 pt-5 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Account created
                                        </p>
                                        <p className="mt-1 text-sm text-gray-200">
                                            {formatDate(admin?.createdAt)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Two-factor authentication
                                        </p>
                                        <p className="mt-1 text-sm text-gray-200">
                                            {admin?.twoFactorEnabled
                                                ? "Enabled"
                                                : "Not enabled"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-2xl border border-[#292929] bg-[#1b1b1b] p-6">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                                        <FiShield size={22} />
                                    </div>

                                    <div>
                                        <h2 className="text-lg font-semibold">
                                            Login Activity
                                        </h2>
                                        <p className="text-sm text-gray-500">
                                            Recent successful admin sign-ins
                                        </p>
                                    </div>
                                </div>

                                {logins.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center">
                                        <FiClock className="mx-auto mb-3 text-2xl text-gray-600" />
                                        <p className="text-sm text-gray-300">
                                            No login history available yet.
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            New successful logins will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {logins.map((login) => (
                                            <article
                                                key={login.id}
                                                className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
                                            >
                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                    <div className="flex min-w-0 items-start gap-3">
                                                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-gray-400">
                                                            <FiMonitor />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm font-medium text-gray-200">
                                                                {getBrowserLabel(login.userAgent)}
                                                            </p>
                                                            <p className="mt-1 break-all text-xs text-gray-500">
                                                                {login.userAgent || "Device details unavailable"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span className="shrink-0 text-xs text-gray-400">
                                                        {formatDate(login.createdAt)}
                                                    </span>
                                                </div>


                                                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-xs text-gray-400">
                                                    <span className="inline-flex items-center gap-2">
                                                        <FiMapPin />
                                                        IP: {
                                                            !login.ipAddress
                                                                ? "Unavailable"
                                                                : ["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(
                                                                    login.ipAddress
                                                                )
                                                                    ? "Localhost (development)"
                                                                    : login.ipAddress
                                                        }
                                                    </span>

                                                    <span>
                                                        Method: {login.loginMethod || "Password"}
                                                    </span>

                                                    {login.location && (
                                                        <span className="inline-flex items-center gap-2">
                                                            <FiMapPin />
                                                            Location: {
                                                                [
                                                                    login.location.city,
                                                                    login.location.region,
                                                                    login.location.country,
                                                                ]
                                                                    .filter(Boolean)
                                                                    .join(", ") || "Unavailable"
                                                            }
                                                        </span>
                                                    )}
                                                </div>

                                                <LoginLocationMap location={login.location} />

                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>


                            {/* Seasonal Effects Manager */}
                            <section className="rounded-2xl border border-[#292929] bg-[#1b1b1b] p-6">

                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
                                            <span className="text-xl">❄</span>
                                        </div>

                                        <div>
                                            <h2 className="text-lg font-semibold">
                                                Seasonal Effects Manager
                                            </h2>
                                            <p className="text-sm text-gray-500">
                                                Schedule and manage seasonal storefront effects.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={fetchSeasonalConfig}
                                        disabled={seasonalLoading}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 disabled:opacity-50"
                                    >
                                        <FiRefreshCw className={seasonalLoading ? "animate-spin" : ""} />
                                        Refresh
                                    </button>
                                </div>

                                {seasonalError && (
                                    <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                                        {seasonalError}
                                    </div>
                                )}

                                {seasonalMessage && (
                                    <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                                        {seasonalMessage}
                                    </div>
                                )}

                                {seasonalLoading ? (
                                    <div className="mt-6 animate-pulse rounded-xl bg-white/5 p-8 text-center text-sm text-gray-400">
                                        Loading seasonal configuration...
                                    </div>
                                ) : (
                                    <>
                                        {/* Global switch */}
                                        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <h3 className="font-medium text-white">
                                                    Global Seasonal Effects
                                                </h3>
                                                <p className="mt-1 text-sm text-gray-400">
                                                    Master switch for all seasonal effects.
                                                </p>
                                            </div>


                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={seasonalConfig.enabled}
                                                onClick={() => {
                                                    setSeasonalConfig((current) => ({
                                                        ...current,
                                                        enabled: !current.enabled,
                                                    }));
                                                }}
                                                className="flex items-center gap-3"
                                            >
                                                <span className={`text-sm font-medium ${seasonalConfig.enabled
                                                    ? "text-emerald-400"
                                                    : "text-gray-500"
                                                    }`}>
                                                    {seasonalConfig.enabled ? "Enabled" : "Disabled"}
                                                </span>

                                                <span
                                                    className={`relative h-6 w-11 rounded-full transition-colors ${seasonalConfig.enabled
                                                        ? "bg-emerald-500"
                                                        : "bg-gray-600"
                                                        }`}
                                                >
                                                    <span
                                                        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-transform ${seasonalConfig.enabled
                                                            ? "translate-x-6"
                                                            : "translate-x-1"
                                                            }`}
                                                    />
                                                </span>
                                            </button>

                                        </div>

                                        {/* Add effect */}
                                        <div className="mt-6">
                                            <h3 className="mb-3 text-sm font-semibold text-gray-200">
                                                Add a Seasonal Effect
                                            </h3>

                                            <div className="flex flex-col gap-3 sm:flex-row">
                                                <select
                                                    value={newSeasonalEffectKey}
                                                    onChange={(e) =>
                                                        setNewSeasonalEffectKey(e.target.value)
                                                    }
                                                    className="min-h-11 flex-1 rounded-xl border border-white/10 bg-[#242424] px-4 text-sm text-white outline-none focus:border-violet-500"
                                                >
                                                    <option value="">Choose an effect</option>

                                                    {availableSeasonalEffects
                                                        .filter((item) =>
                                                            !seasonalConfig.effects.some(
                                                                (effect) => effect.key === item.key
                                                            )
                                                        )
                                                        .map((item) => (
                                                            <option key={item.key} value={item.key}>
                                                                {item.label}
                                                            </option>
                                                        ))}
                                                </select>

                                                <button
                                                    type="button"
                                                    disabled={!newSeasonalEffectKey}
                                                    onClick={() => {
                                                        addSeasonalEffect(newSeasonalEffectKey);
                                                        setNewSeasonalEffectKey("");
                                                    }}
                                                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    Add Effect
                                                </button>
                                            </div>
                                        </div>

                                        {/* Configured effects */}
                                        <div className="mt-6 space-y-5">

                                            {seasonalConfig.effects.length === 0 ? (
                                                <div className="rounded-xl border border-dashed border-white/10 px-5 py-10 text-center">
                                                    <p className="text-sm text-gray-300">
                                                        No seasonal effects configured.
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Add an effect above to get started.
                                                    </p>
                                                </div>
                                            ) : (
                                                seasonalConfig.effects.map((effect) => {
                                                    const effectInfo =
                                                        availableSeasonalEffects.find(
                                                            (item) => item.key === effect.key
                                                        );

                                                    const title =
                                                        effectInfo?.label || effect.key;

                                                    const schedule = effect.schedule || {};
                                                    const settings = effect.settings || {};

                                                    return (
                                                        <article
                                                            key={effect.key}
                                                            className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
                                                        >
                                                            {/* Effect header */}
                                                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                                                <div>
                                                                    <h3 className="font-semibold text-white">
                                                                        {title}
                                                                    </h3>
                                                                    <p className="mt-1 text-xs text-gray-500">
                                                                        {effectInfo?.description ||
                                                                            "Custom seasonal effect."}
                                                                    </p>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (
                                                                            window.confirm(
                                                                                `Remove ${title} configuration?`
                                                                            )
                                                                        ) {
                                                                            removeSeasonalEffect(effect.key);
                                                                        }
                                                                    }}
                                                                    className="self-start rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10"
                                                                >
                                                                    Remove
                                                                </button>
                                                            </div>

                                                            {/* Enable effect */}
                                                            <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
                                                                <div>
                                                                    <p className="text-sm font-medium text-gray-200">
                                                                        Enable this effect
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        Independent effect activation.
                                                                    </p>
                                                                </div>

                                                                <input
                                                                    type="checkbox"
                                                                    checked={effect.enabled === true}
                                                                    onChange={(e) =>
                                                                        updateSeasonalEffect(effect.key, {
                                                                            enabled: e.target.checked,
                                                                        })
                                                                    }
                                                                    className="h-5 w-5 accent-emerald-500"
                                                                />
                                                            </div>

                                                            {/* Activation mode */}
                                                            <div className="mt-5">
                                                                <label className="mb-2 block text-sm font-medium text-gray-300">
                                                                    Activation Mode
                                                                </label>

                                                                <select
                                                                    value={effect.mode || "automatic"}
                                                                    onChange={(e) =>
                                                                        updateSeasonalEffect(effect.key, {
                                                                            mode: e.target.value,
                                                                        })
                                                                    }
                                                                    className="w-full rounded-xl border border-white/10 bg-[#242424] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                                                                >
                                                                    <option value="automatic">
                                                                        Automatic Schedule
                                                                    </option>
                                                                    <option value="manual">
                                                                        Manual Activation
                                                                    </option>
                                                                </select>

                                                                <p className="mt-2 text-xs text-gray-500">
                                                                    Manual mode ignores the date schedule.
                                                                </p>
                                                            </div>

                                                            {/* Schedule */}
                                                            {effect.mode === "automatic" && (
                                                                <div className="mt-5 rounded-xl border border-white/5 bg-black/10 p-4">
                                                                    <h4 className="mb-4 text-sm font-medium text-gray-200">
                                                                        Activation Schedule
                                                                    </h4>

                                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                                        <div>
                                                                            <label className="mb-2 block text-xs text-gray-400">
                                                                                Start date
                                                                            </label>

                                                                            <div className="flex gap-2">
                                                                                <input
                                                                                    type="number"
                                                                                    min="1"
                                                                                    max="31"
                                                                                    value={schedule.startDay ?? ""}
                                                                                    onChange={(e) =>
                                                                                        updateSeasonalEffect(effect.key, {
                                                                                            schedule: {
                                                                                                startDay: Number(e.target.value),
                                                                                            },
                                                                                        })
                                                                                    }
                                                                                    className="w-20 rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-sm text-white"
                                                                                    placeholder="Day"
                                                                                />

                                                                                <select
                                                                                    value={schedule.startMonth ?? 12}
                                                                                    onChange={(e) =>
                                                                                        updateSeasonalEffect(effect.key, {
                                                                                            schedule: {
                                                                                                startMonth: Number(e.target.value),
                                                                                            },
                                                                                        })
                                                                                    }
                                                                                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-sm text-white"
                                                                                >
                                                                                    {Array.from({ length: 12 }, (_, i) => (
                                                                                        <option key={i + 1} value={i + 1}>
                                                                                            {new Date(2025, i, 1).toLocaleString("en-IN", {
                                                                                                month: "long",
                                                                                            })}
                                                                                        </option>
                                                                                    ))}
                                                                                </select>
                                                                            </div>
                                                                        </div>

                                                                        <div>
                                                                            <label className="mb-2 block text-xs text-gray-400">
                                                                                End date
                                                                            </label>

                                                                            <div className="flex gap-2">
                                                                                <input
                                                                                    type="number"
                                                                                    min="1"
                                                                                    max="31"
                                                                                    value={schedule.endDay ?? ""}
                                                                                    onChange={(e) =>
                                                                                        updateSeasonalEffect(effect.key, {
                                                                                            schedule: {
                                                                                                endDay: Number(e.target.value),
                                                                                            },
                                                                                        })
                                                                                    }
                                                                                    className="w-20 rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-sm text-white"
                                                                                    placeholder="Day"
                                                                                />

                                                                                <select
                                                                                    value={schedule.endMonth ?? 1}
                                                                                    onChange={(e) =>
                                                                                        updateSeasonalEffect(effect.key, {
                                                                                            schedule: {
                                                                                                endMonth: Number(e.target.value),
                                                                                            },
                                                                                        })
                                                                                    }
                                                                                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-sm text-white"
                                                                                >
                                                                                    {Array.from({ length: 12 }, (_, i) => (
                                                                                        <option key={i + 1} value={i + 1}>
                                                                                            {new Date(2025, i, 1).toLocaleString("en-IN", {
                                                                                                month: "long",
                                                                                            })}
                                                                                        </option>
                                                                                    ))}
                                                                                </select>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div className="mt-4">
                                                                        <label className="mb-2 block text-xs text-gray-400">
                                                                            Timezone
                                                                        </label>

                                                                        <input
                                                                            type="text"
                                                                            value={schedule.timezone || "Asia/Kolkata"}
                                                                            onChange={(e) =>
                                                                                updateSeasonalEffect(effect.key, {
                                                                                    schedule: {
                                                                                        timezone: e.target.value,
                                                                                    },
                                                                                })
                                                                            }
                                                                            placeholder="Asia/Kolkata"
                                                                            className="w-full rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-sm text-white"
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Snowfall settings */}
                                                            {effect.key === "snowfall" && (
                                                                <div className="mt-5 rounded-xl border border-sky-500/10 bg-sky-500/[0.03] p-4">
                                                                    <h4 className="mb-4 text-sm font-medium text-sky-300">
                                                                        Snowfall Appearance
                                                                    </h4>

                                                                    <div className="space-y-5">
                                                                        <div>
                                                                            <div className="mb-2 flex justify-between text-sm">
                                                                                <label className="text-gray-300">
                                                                                    Snow Density
                                                                                </label>
                                                                                <span className="text-gray-400">
                                                                                    {settings.density ?? 100}%
                                                                                </span>
                                                                            </div>

                                                                            <input
                                                                                type="range"
                                                                                min="10"
                                                                                max="200"
                                                                                step="10"
                                                                                value={settings.density ?? 100}
                                                                                onChange={(e) =>
                                                                                    updateSeasonalEffect(effect.key, {
                                                                                        settings: {
                                                                                            density: Number(e.target.value),
                                                                                        },
                                                                                    })
                                                                                }
                                                                                className="w-full accent-sky-500"
                                                                            />
                                                                        </div>

                                                                        <div>
                                                                            <div className="mb-2 flex justify-between text-sm">
                                                                                <label className="text-gray-300">
                                                                                    Snow Accumulation
                                                                                </label>
                                                                                <span className="text-gray-400">
                                                                                    {settings.pileHeight ?? 12}
                                                                                </span>
                                                                            </div>

                                                                            <input
                                                                                type="range"
                                                                                min="0"
                                                                                max="30"
                                                                                step="1"
                                                                                value={settings.pileHeight ?? 12}
                                                                                onChange={(e) =>
                                                                                    updateSeasonalEffect(effect.key, {
                                                                                        settings: {
                                                                                            pileHeight: Number(e.target.value),
                                                                                        },
                                                                                    })
                                                                                }
                                                                                className="w-full accent-sky-500"
                                                                            />
                                                                        </div>

                                                                        <label className="flex items-center justify-between gap-3 text-sm text-gray-300">
                                                                            Cursor Melting
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={settings.cursorMelting !== false}
                                                                                onChange={(e) =>
                                                                                    updateSeasonalEffect(effect.key, {
                                                                                        settings: {
                                                                                            cursorMelting: e.target.checked,
                                                                                        },
                                                                                    })
                                                                                }
                                                                                className="h-4 w-4 accent-sky-500"
                                                                            />
                                                                        </label>

                                                                        <label className="flex items-center justify-between gap-3 text-sm text-gray-300">
                                                                            Wind Effect
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={settings.wind !== false}
                                                                                onChange={(e) =>
                                                                                    updateSeasonalEffect(effect.key, {
                                                                                        settings: {
                                                                                            wind: e.target.checked,
                                                                                        },
                                                                                    })
                                                                                }
                                                                                className="h-4 w-4 accent-sky-500"
                                                                            />
                                                                        </label>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </article>
                                                    );
                                                })
                                            )}
                                        </div>

                                        {/* Save */}
                                        <div className="mt-6 flex flex-col gap-3 border-t border-white/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                            <p className="text-xs text-gray-500">
                                                Remember to save your changes before leaving this page.
                                            </p>

                                            <button
                                                type="button"
                                                onClick={saveSeasonalConfig}
                                                disabled={seasonalSaving}
                                                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {seasonalSaving
                                                    ? "Saving..."
                                                    : "Save Seasonal Settings"}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </section>

                            <section className="rounded-2xl border border-[#292929] bg-[#1b1b1b] p-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                                        <FiShield size={22} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h2 className="text-lg font-semibold">
                                            Passkey Security
                                        </h2>

                                        <p className="mt-1 text-sm leading-6 text-gray-400">
                                            Manage the passkeys registered to your admin account.
                                        </p>

                                        <div className="mt-5 space-y-3">
                                            {passkeysLoading ? (
                                                <div className="animate-pulse rounded-xl border border-white/5 bg-white/[0.02] p-5 text-sm text-gray-400">
                                                    Loading registered passkeys...
                                                </div>
                                            ) : passkeys.length === 0 ? (
                                                <div className="rounded-xl border border-dashed border-white/10 p-5">
                                                    <p className="text-sm text-gray-300">
                                                        No passkeys found.
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Register a passkey to get started.
                                                    </p>
                                                </div>
                                            ) : (
                                                passkeys.map((passkey) => (
                                                    <article
                                                        key={passkey.id}
                                                        className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                                                                <FiShield size={19} />
                                                            </div>

                                                            <div className="min-w-0 flex-1">
                                                                <p className="break-words text-sm font-medium text-gray-200">
                                                                    {passkey.name || "My passkey"}
                                                                </p>

                                                                <p className="mt-1 text-xs text-gray-400">
                                                                    Device type: {passkey.deviceType || "Unknown"}
                                                                </p>

                                                                <p className="mt-1 text-xs text-gray-500">
                                                                    Registered: {formatDate(passkey.createdAt)}
                                                                </p>

                                                                <p className="mt-1 text-xs text-gray-500">
                                                                    Last used: {formatDate(passkey.lastUsedAt)}
                                                                </p>

                                                                <p className="mt-2 text-xs text-gray-500">
                                                                    {passkey.backedUp
                                                                        ? "Backup eligible"
                                                                        : "Backup not reported"}
                                                                </p>
                                                            </div>

                                                            <div className="flex shrink-0 flex-col items-end gap-2">
                                                                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs text-emerald-300">
                                                                    Registered
                                                                </span>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => removePasskey(passkey)}
                                                                    disabled={removingPasskeyId === passkey.id}
                                                                    className="rounded-lg border border-red-500/20 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                                                                >
                                                                    {removingPasskeyId === passkey.id
                                                                        ? "Removing..."
                                                                        : "Remove"}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </article>
                                                ))
                                            )}
                                        </div>

                                        {passkeyActionError && (
                                            <p role="alert" className="mt-3 text-sm text-red-400">
                                                {passkeyActionError}
                                            </p>
                                        )}

                                        <button
                                            type="button"
                                            onClick={fetchPasskeys}
                                            disabled={passkeysLoading}
                                            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-gray-300 transition hover:bg-white/10 disabled:opacity-50"
                                        >
                                            <FiRefreshCw
                                                className={passkeysLoading ? "animate-spin" : ""}
                                            />
                                            Refresh passkeys
                                        </button>

                                        <button
                                            type="button"
                                            onClick={registerPasskey}
                                            disabled={passkeyLoading}
                                            className="mt-4 ml-2 inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <FiShield size={17} />
                                            {passkeyLoading ? "Registering passkey..." : "Register Passkey"}
                                        </button>

                                    </div>
                                </div>
                            </section>


                        </>
                    )}
                </div>
            </main>
        </>
    );
}
