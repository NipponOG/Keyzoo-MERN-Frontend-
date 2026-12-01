// Server-side data layer for the homepage banners.
// Runs on the server, so there are no client waterfalls and the HTML arrives
// with the banner images already in it (this is what makes `priority` work).

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Cache for 60s. Admin edits show up within a minute.
// For instant updates, call revalidateTag("home-banners") from your admin API route.
const REVALIDATE_SECONDS = 60;

async function fetchBanners(path) {
    try {
        const res = await fetch(`${API_URL}/home/${path}`, {
            next: { revalidate: REVALIDATE_SECONDS, tags: ["home-banners"] },
            signal: AbortSignal.timeout(5000), // never hang the page on a slow API
        });

        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        return Array.isArray(json?.data) ? json.data : [];
    } catch (error) {
        console.error(`[home-banners] "${path}" failed:`, error);
        return []; // one failing endpoint must not take down the others
    }
}

export async function getHomeBanners() {
    // All four requests run in parallel.
    const [hero, games, promos, categories] = await Promise.all([
        fetchBanners("hero"),
        fetchBanners("game-banners"),
        fetchBanners("promo-banners"),
        fetchBanners("category-banners"),
    ]);

    // The side column holds two banners. Prefer one game + one promo,
    // then fill any gap from whichever list has extras.
    const side = [
        ...games.slice(0, 1),
        ...promos.slice(0, 1),
        ...games.slice(1),
        ...promos.slice(1),
    ]
        .filter((b) => b?.image)
        .slice(0, 2);

    return {
        hero: hero.filter((b) => b?.image),
        side,
        categories: categories.filter((b) => b?.desktopImage),
    };
}