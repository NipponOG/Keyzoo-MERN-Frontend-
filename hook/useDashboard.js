import { useCallback, useEffect, useRef, useState } from "react";
import adminFetch from "@/lib/adminFetch";

export function useDebounced(value, delay = 350) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);

    return debounced;
}

// Returns a function that creates an "is this still the newest request?" check.
export function useLatest() {
    const seq = useRef(0);

    return useCallback(() => {
        const id = ++seq.current;
        return () => id === seq.current;
    }, []);
}

// One stable listener that always sees the current handler (no stale state).
export function useHotkeys(handler) {
    const ref = useRef(handler);

    useEffect(() => {
        ref.current = handler;
    });

    useEffect(() => {
        const onKeyDown = (e) => {
            const el = e.target;
            const typing =
                el?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el?.tagName);
            ref.current(e, typing);
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);
}

// Polls only while the tab is visible, and refreshes when the user comes back.
export function usePolling(callback, delay = 60000) {
    const ref = useRef(callback);

    useEffect(() => {
        ref.current = callback;
    });

    useEffect(() => {
        const tick = () => {
            if (document.visibilityState === "visible") ref.current();
        };

        const id = setInterval(tick, delay);
        document.addEventListener("visibilitychange", tick);

        return () => {
            clearInterval(id);
            document.removeEventListener("visibilitychange", tick);
        };
    }, [delay]);
}

export function useDashboardData() {
    const [products, setProducts] = useState([]);
    const [inventory, setInventory] = useState({
        totalProducts: 0,
        totalKeys: 0,
        lowStock: 0,
        outOfStock: 0,
    });
    const [dashboardOrders, setDashboardOrders] = useState([]);
    const [productCount, setProductCount] = useState(0);

    const nextInventory = useLatest();
    const nextStats = useLatest();

    const refreshInventory = useCallback(async () => {
        const isLatest = nextInventory();

        try {
            const data = await adminFetch("/admin/inventory");
            if (!isLatest()) return;

            setInventory({
                totalProducts: data.totalProducts,
                totalKeys: data.totalKeys,
                lowStock: data.lowStock,
                outOfStock: data.outOfStock,
            });
            setProducts(data.products || []);
        } catch (error) {
            console.error("Failed to fetch inventory:", error);
        }
    }, [nextInventory]);

    const refreshStats = useCallback(async () => {
        const isLatest = nextStats();

        try {
            const data = await adminFetch("/admin/dashboard");
            if (isLatest()) setDashboardOrders(data.data || []);
        } catch (error) {
            console.error("Failed to fetch dashboard stats:", error);
        }
    }, [nextStats]);

    useEffect(() => {
        refreshInventory();
        refreshStats();

        adminFetch("/admin/products-count")
            .then((data) => setProductCount(data.total || 0))
            .catch((error) => console.error("Failed to fetch product count:", error));
    }, [refreshInventory, refreshStats]);

    usePolling(() => {
        refreshInventory();
        refreshStats();
    });

    return {
        products,
        setProducts,
        inventory,
        dashboardOrders,
        productCount,
        refreshInventory,
        refreshStats,
    };
}
