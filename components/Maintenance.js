import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { apiFetch } from "@/lib/api";

/*
 * Maintenance page.
 *
 * - Zero animation JavaScript: the gears are pure CSS (framer-motion was ~30 KB+
 *   of JS just to rotate one icon). The page is fully static, so it can be
 *   served from the CDN even while your API is busy.
 * - Shows the message an admin set, and the time maintenance started.
 * - Re-checks the public status endpoint and sends visitors back to the store
 *   automatically as soon as maintenance is switched off.
 */

const POLL_MS = 30_000;

const DEFAULT_MESSAGE =
    "We’re performing scheduled maintenance. We apologise for any inconvenience and appreciate your patience.";

const sinceFormat = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
});

// Feather "settings" gear
const GEAR_PATH =
    "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.09a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z";

function GearIcon({ className }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            <path d={GEAR_PATH} />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export default function Maintenance() {
    const router = useRouter();

    const [message, setMessage] = useState(DEFAULT_MESSAGE);
    const [since, setSince] = useState(null);
    const [checking, setChecking] = useState(false);
    const [notice, setNotice] = useState(null); // { type: "info" | "error", text }

    const inFlight = useRef(false);

    const check = useCallback(
        async ({ manual = false } = {}) => {
            if (inFlight.current) return;
            inFlight.current = true;

            if (manual) {
                setChecking(true);
                setNotice(null);
            }

            try {
                const response = await apiFetch("/maintenance/status");
                const status = response?.data;
                if (!status) throw new Error("Unexpected response");

                if (!status.enabled) {
                    router.replace("/"); // store is back
                    return;
                }

                if (status.message) setMessage(status.message);
                if (status.updatedAt) setSince(status.updatedAt);

                if (manual) {
                    setNotice({
                        type: "info",
                        text: "Still under maintenance. This page will reload automatically when we’re back.",
                    });
                }
            } catch {
                if (manual) {
                    setNotice({
                        type: "error",
                        text: "Couldn’t reach the server. Please check your connection and try again.",
                    });
                }
            } finally {
                inFlight.current = false;
                if (manual) setChecking(false);
            }
        },
        [router]
    );

    // Check on load, every 30s while the tab is visible, when the tab is shown
    // again, and when the connection comes back.
    useEffect(() => {
        check();

        const tick = () => {
            if (document.visibilityState === "visible") check();
        };

        const timer = setInterval(tick, POLL_MS);
        document.addEventListener("visibilitychange", tick);
        window.addEventListener("online", tick);

        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", tick);
            window.removeEventListener("online", tick);
        };
    }, [check]);

    return (
        <>
            <Head>
                <title>Under maintenance | Keyzoo</title>
                <meta name="robots" content="noindex,nofollow" />
                <meta name="description" content="Keyzoo is briefly offline for maintenance. We’ll be back soon." />
            </Head>

            <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d0d0f] px-6 py-12 text-center text-white">
                {/* Soft brand glow (pure CSS, no image) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(129,77,229,0.22),transparent_60%)]"
                />

                <div className="relative z-10 w-full max-w-xl">
                    {/* Gears: two interlocking, spinning in opposite directions */}
                    <div className="relative mx-auto mb-8 h-32 w-40" aria-hidden="true">
                        <GearIcon className="absolute left-0 top-0 h-24 w-24 text-[#814DE5] [animation-duration:10s] animate-spin motion-reduce:animate-none" />
                        <GearIcon className="absolute bottom-0 right-0 h-14 w-14 text-gray-500 [animation-direction:reverse] [animation-duration:6s] animate-spin motion-reduce:animate-none" />
                    </div>

                    <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-gray-300">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60 motion-reduce:animate-none" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                        </span>
                        Scheduled maintenance
                    </p>

                    <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">We’ll be back soon!</h1>

                    <p
                        role="status"
                        aria-live="polite"
                        className="mx-auto mt-5 max-w-md text-base leading-relaxed text-gray-400 sm:text-lg"
                    >
                        {message}
                    </p>

                    {since && (
                        <p className="mt-3 text-xs text-gray-500">
                            Started {sinceFormat.format(new Date(since))}
                        </p>
                    )}

                    <div className="mt-8 flex flex-col items-center gap-3">
                        <button
                            type="button"
                            onClick={() => check({ manual: true })}
                            disabled={checking}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#814DE5] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#6C34D8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#814DE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0f] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {checking && (
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" />
                            )}
                            {checking ? "Checking…" : "Check again"}
                        </button>

                        <p
                            aria-live="polite"
                            className={`min-h-[1.25rem] text-xs ${notice?.type === "error" ? "text-red-400" : "text-gray-500"}`}
                        >
                            {notice?.text || "We check automatically every 30 seconds."}
                        </p>
                    </div>
                </div>
            </main>
        </>
    );
}