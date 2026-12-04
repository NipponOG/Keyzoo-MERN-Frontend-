import { useCallback, useEffect, useSyncExternalStore } from "react";
import adminFetch from "@/lib/adminFetch";

/*
 * One shared store for the dashboard time series.
 *
 * Revenue, Orders and Refunds all come from the same data, so every chart
 * that asks for the same range shares ONE request and ONE poll, instead of
 * each chart fetching and polling on its own.
 */

const POLL_MS = 60_000;
const FRESH_MS = 5_000; // don't refetch data that is younger than this

const SERVER_SNAPSHOT = { data: null, status: "loading", refreshing: false };
const entries = new Map(); // range -> { listeners, promise, fetchedAt, snapshot }

function getEntry(range) {
    let entry = entries.get(range);

    if (!entry) {
        entry = {
            listeners: new Set(),
            promise: null,
            fetchedAt: 0,
            snapshot: { data: null, status: "loading", refreshing: false },
        };
        entries.set(range, entry);
    }

    return entry;
}

function publish(entry, patch) {
    entry.snapshot = { ...entry.snapshot, ...patch }; // new object => subscribers re-render
    entry.listeners.forEach((listener) => listener());
}

export function loadSeries(range, { fresh = false } = {}) {
    const entry = getEntry(range);

    if (entry.promise) return entry.promise; // already in flight: share it
    if (!fresh && Date.now() - entry.fetchedAt < FRESH_MS) return Promise.resolve();

    publish(entry, { refreshing: true });

    entry.promise = adminFetch(`/admin/dashboard/series?range=${range}${fresh ? "&fresh=1" : ""}`)
        .then((response) => {
            publish(entry, {
                data: { points: response?.data || [], meta: response?.meta || null },
                status: "ready",
            });
        })
        .catch((error) => {
            console.error("Dashboard series error:", error);
            // A failed background refresh keeps whatever is already on screen
            publish(entry, { status: entry.snapshot.data ? "ready" : "error" });
        })
        .finally(() => {
            entry.fetchedAt = Date.now();
            entry.promise = null;
            publish(entry, { refreshing: false });
        });

    return entry.promise;
}

export function useSeries(range) {
    const entry = getEntry(range);

    const subscribe = useCallback(
        (callback) => {
            entry.listeners.add(callback);
            return () => entry.listeners.delete(callback);
        },
        [entry]
    );

    const snapshot = useSyncExternalStore(
        subscribe,
        () => entry.snapshot,
        () => SERVER_SNAPSHOT
    );

    useEffect(() => {
        loadSeries(range);

        // Poll only while the tab is visible; refresh when it becomes visible again.
        // Several charts ticking together still produce a single request.
        const tick = () => {
            if (document.visibilityState === "visible") loadSeries(range);
        };

        const timer = setInterval(tick, POLL_MS);
        document.addEventListener("visibilitychange", tick);

        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", tick);
        };
    }, [range]);

    const reload = useCallback(() => loadSeries(range, { fresh: true }), [range]);

    return { ...snapshot, reload };
}
