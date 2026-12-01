import { useEffect, useState } from "react";

/**
 * Data layer for the homepage hero slider.
 * Talks to the Keyzoo backend: GET /api/v1/hero-sliders (published only,
 * already sorted by sortOrder).
 *
 * Set NEXT_PUBLIC_API_URL in .env.local, e.g.
 *   NEXT_PUBLIC_API_URL=http://localhost:5000
 */
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

/** 3499 + "INR" -> "₹3,499". Returns "" when there is no usable price. */
export function formatPrice(value, currency = "INR") {
    if (typeof value !== "number" || !Number.isFinite(value)) return "";
    const digits = Number.isInteger(value) ? 0 : 2;
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
        }).format(value);
    } catch {
        // Unknown currency code
        return `${currency} ${value}`;
    }
}

/** Backend document -> the shape BannerCarousel expects. */
export function mapHeroSlider(doc) {
    const hasDiscount =
        typeof doc.price === "number" && typeof doc.oldPrice === "number" && doc.oldPrice > doc.price;

    return {
        id: String(doc._id),
        title: doc.title ?? "",
        tag: doc.tag ?? "",
        text: doc.text ?? "",
        image: doc.image,
        sideImage: doc.sideImage || null,
        href: doc.link || "#",
        price: formatPrice(doc.price, doc.currency),
        oldPrice: hasDiscount ? formatPrice(doc.oldPrice, doc.currency) : "",
    };
}

/** Plain fetch, also usable in getStaticProps / getServerSideProps. */
export async function fetchHeroSliders({ signal } = {}) {
    const res = await fetch(`${API_URL}/hero-sliders`, {
        signal,
        headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`Hero sliders request failed (${res.status})`);

    const body = await res.json();
    return Array.isArray(body.data) ? body.data.map(mapHeroSlider) : [];
}

/** React hook: { slides, loading, error }. Pass { enabled: false } to skip fetching. */
export function useHeroSliders({ enabled = true } = {}) {
    const [state, setState] = useState({ slides: [], loading: enabled, error: null });

    useEffect(() => {
        if (!enabled) return;
        const controller = new AbortController();

        fetchHeroSliders({ signal: controller.signal })
            .then((slides) => setState({ slides, loading: false, error: null }))
            .catch((error) => {
                if (error.name !== "AbortError") setState({ slides: [], loading: false, error });
            });

        return () => controller.abort();
    }, [enabled]);

    return state;
}