import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowRight, Bell, BellRing, ChevronLeft, ChevronRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import useCurrency from "@/hook/useCurrency";
import HoverCard from "@/components/HoverCard";
import OptimizedImage from "@/components/Image/OptimizedImage";

/* -------------------------------------------------------------------------- */
/*  Config                                                                     */
/* -------------------------------------------------------------------------- */

const ENDPOINT = "/gift-cards/best-selling";
const CACHE_TTL = 60_000; // reuse the list for 60s (instant when navigating back to the page)
const SKELETON_COUNT = 6;

// Same key the PSN gift-card page uses, so "Notify me" is remembered across both
const NOTIFY_KEY = "keyzoo:notify-me";

// Must match the slide widths below so the browser downloads the right image size
const IMAGE_SIZES = "(max-width: 639px) 44vw, (max-width: 767px) 30vw, (max-width: 1023px) 24vw, 16vw";

// Slide width = (track width - gaps) / slides visible. `--n` is set per breakpoint on the
// track; the fractional values (2.3, 3.3...) show a peek of the next card so it reads as scrollable.
// Pure CSS, so there is no layout jump on load (Swiper rendered 1 slide until JS ran).
const SLIDE_STYLE = { width: "calc((100% - (var(--n) - 1) * 1rem) / var(--n))" };

const FOCUS =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121212]";

/* -------------------------------------------------------------------------- */
/*  Data                                                                       */
/* -------------------------------------------------------------------------- */

let cached = null; // { items, at } shared by every mount of this component

function useBestSellingGiftCards() {
    const [state, setState] = useState(() =>
        cached ? { items: cached.items, status: "ready" } : { items: [], status: "loading" }
    );

    useEffect(() => {
        // fresh enough: nothing to do. Stale: show it now, refresh quietly below.
        if (cached && Date.now() - cached.at < CACHE_TTL) return;

        const controller = new AbortController();

        (async () => {
            try {
                const res = await apiFetch(ENDPOINT, { signal: controller.signal });
                const items = Array.isArray(res?.data) ? res.data : [];

                cached = { items, at: Date.now() };
                setState({ items, status: "ready" });
            } catch (error) {
                if (error.name === "AbortError") return;
                console.error("Failed to fetch best selling gift cards:", error);

                // keep whatever we're already showing; only show "error" if there is nothing
                setState((prev) => (prev.items.length ? prev : { items: [], status: "error" }));
            }
        })();

        return () => controller.abort();
    }, []);

    return state;
}

/**
 * "Notify me" list for sold-out cards (stored in this browser for now).
 * TODO (backend): POST the product id to a stock-alert endpoint from `add`.
 */
function useNotifyList() {
    const [ids, setIds] = useState(() => new Set());
    const idsRef = useRef(ids);

    useEffect(() => {
        try {
            const saved = JSON.parse(window.localStorage.getItem(NOTIFY_KEY) || "[]");
            if (Array.isArray(saved)) {
                idsRef.current = new Set(saved);
                setIds(idsRef.current);
            }
        } catch {
            /* ignore corrupted storage */
        }
    }, []);

    const add = useCallback((id) => {
        if (idsRef.current.has(id)) return false;

        const next = new Set(idsRef.current).add(id);
        idsRef.current = next;
        setIds(next);

        try {
            window.localStorage.setItem(NOTIFY_KEY, JSON.stringify([...next]));
        } catch {
            /* storage blocked: still works for this session */
        }
        return true;
    }, []);

    return [ids, add];
}

const positive = (value) => (Number(value) > 0 ? Number(value) : 0);

/** Everything a tile needs, computed once per fetch instead of on every render. */
function toCard(item) {
    // The old code showed Number(item.discountPrice).toFixed(2): "NaN" or "0.00" whenever
    // a card had no discount price. Fall back to the normal price instead.
    const price = positive(item.discountPrice) || positive(item.price);
    const original = Math.max(positive(item.originalPrice), positive(item.price));

    return {
        id: item._id,
        slug: item.slug,
        title: item.title,
        image: item.image,
        platform: item.platform,
        region: item.card_region?.trim().toUpperCase() || "",
        available: item.available === true,
        price,
        original,
        discount: original > price && original > 0 ? Math.round(((original - price) / original) * 100) : 0,
    };
}

/* -------------------------------------------------------------------------- */
/*  Product tile                                                               */
/* -------------------------------------------------------------------------- */

const TILE =
    "group relative block w-full rounded-2xl border border-white/10 bg-[#1a1a1a] p-1.5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-xl hover:shadow-black/40";

const GiftCardTile = memo(function GiftCardTile({ card, symbol, notified, onNotify }) {
    const { available } = card;

    const content = (
        <>
            <div className="relative aspect-[3/5] w-full overflow-hidden rounded-xl bg-neutral-900">
                <OptimizedImage
                    src={card.image}
                    alt={card.title || "Gift card"}
                    available={available}
                    sizes={IMAGE_SIZES}
                    fill
                    className={`object-center ${available ? "" : "grayscale opacity-60"}`}
                />

                {card.platform && (
                    <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white backdrop-blur-sm">
                        {card.platform}
                    </span>
                )}

                {card.discount > 0 && (
                    <span className="absolute right-2 top-2 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                        -{card.discount}%
                    </span>
                )}

                {!available && (
                    <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-12">
                        <button
                            type="button"
                            onClick={() => onNotify(card)}
                            disabled={notified}
                            className={`flex w-full max-w-[90%] cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 disabled:cursor-default disabled:opacity-80 ${FOCUS}`}
                        >
                            {notified ? (
                                <>
                                    <BellRing aria-hidden="true" className="h-4 w-4" /> We&apos;ll notify you
                                </>
                            ) : (
                                <>
                                    <Bell aria-hidden="true" className="h-4 w-4" /> Notify me
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>

            <div className="px-2 pb-2 pt-3">
                <HoverCard title={card.title}>
                    <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-white">
                        {card.title}
                    </h3>
                </HoverCard>

                {card.region && (
                    <span className="mt-2 inline-block rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-blue-400">
                        {card.region}
                    </span>
                )}

                <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
                    {available ? (
                        <>
                            <span className="text-lg font-bold text-white">
                                {symbol} {card.price.toFixed(2)}
                            </span>
                            {card.discount > 0 && (
                                <span className="text-xs text-neutral-500 line-through">
                                    {symbol} {card.original.toFixed(2)}
                                </span>
                            )}
                        </>
                    ) : (
                        <span className="text-lg font-bold text-red-500">Sold out</span>
                    )}
                </div>
            </div>
        </>
    );

    return available ? (
        <Link href={`/product/${card.slug}`} className={`${TILE} ${FOCUS}`}>
            {content}
        </Link>
    ) : (
        <div className={`${TILE} cursor-default`}>{content}</div>
    );
});

function SkeletonTile() {
    // same proportions as a real tile, plain CSS (no skeleton library)
    return (
        <div className="animate-pulse rounded-2xl border border-white/5 bg-[#1a1a1a] p-1.5" aria-hidden="true">
            <div className="aspect-[3/5] rounded-xl bg-neutral-800" />
            <div className="space-y-2 px-2 pb-2 pt-3">
                <div className="h-4 w-4/5 rounded bg-neutral-800" />
                <div className="h-3 w-1/3 rounded bg-neutral-800" />
                <div className="h-5 w-1/2 rounded bg-neutral-800" />
            </div>
        </div>
    );
}

function ArrowButton({ direction, disabled, onClick }) {
    const Icon = direction === "prev" ? ChevronLeft : ChevronRight;

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={direction === "prev" ? "Previous gift cards" : "Next gift cards"}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition hover:bg-white/15 disabled:pointer-events-none disabled:opacity-30 ${FOCUS}`}
        >
            <Icon aria-hidden="true" className="h-5 w-5" />
        </button>
    );
}

/* -------------------------------------------------------------------------- */
/*  Carousel                                                                   */
/* -------------------------------------------------------------------------- */

export default function ProductGiftCardCarousel() {
    const { symbol } = useCurrency();
    const { items, status } = useBestSellingGiftCards();
    const [notifiedIds, addNotify] = useNotifyList();

    const cards = useMemo(() => items.map(toCard), [items]);

    const trackRef = useRef(null);
    const frameRef = useRef(0);
    const [edges, setEdges] = useState({ start: true, end: false });

    const updateEdges = useCallback(() => {
        const el = trackRef.current;
        if (!el) return;

        const start = el.scrollLeft <= 4;
        const end = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
        setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    }, []);

    // at most one state check per frame while scrolling
    const onScroll = useCallback(() => {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = requestAnimationFrame(updateEdges);
    }, [updateEdges]);

    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;

        updateEdges();
        const observer = new ResizeObserver(updateEdges);
        observer.observe(el);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frameRef.current);
        };
    }, [updateEdges, status, cards.length]);

    const scrollByPage = useCallback((direction) => {
        const el = trackRef.current;
        if (!el) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: reduceMotion ? "auto" : "smooth" });
    }, []);

    const handleNotify = useCallback(
        (card) => {
            if (addNotify(card.id)) toast.success("Done! We'll let you know when it's back in stock.");
        },
        [addNotify]
    );

    // nothing to show: hide the whole section instead of leaving a heading with empty arrows
    if (status === "error" || (status === "ready" && cards.length === 0)) return null;

    const loading = status === "loading";

    return (
        <section className="my-10" aria-labelledby="best-gift-cards-heading">
            <div className="mb-1 flex items-center justify-between gap-4">
                <h2 id="best-gift-cards-heading" className="text-xl font-bold text-white">
                    Best Selling Gift Cards
                </h2>

                <div className="flex items-center gap-3">
                    <Link
                        href="/store/collection/gift-card"
                        className={`inline-flex items-center gap-1 rounded-md text-sm font-medium text-neutral-300 transition hover:text-white ${FOCUS}`}
                    >
                        Show all
                        <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </Link>

                    {/* arrows are for mouse users; touch screens just swipe */}
                    <div className="hidden gap-2 md:flex">
                        <ArrowButton direction="prev" disabled={loading || edges.start} onClick={() => scrollByPage(-1)} />
                        <ArrowButton direction="next" disabled={loading || edges.end} onClick={() => scrollByPage(1)} />
                    </div>
                </div>
            </div>

            <div role="region" aria-roledescription="carousel" aria-label="Best selling gift cards">
                <ul
                    ref={trackRef}
                    onScroll={onScroll}
                    aria-busy={loading}
                    // py-3 leaves room for the hover lift + shadow, which overflow-x-auto would otherwise clip
                    className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain py-3 [--n:2.3] sm:[--n:3.3] md:[--n:4.3] lg:[--n:5.3] xl:[--n:6.3]"
                >
                    {loading
                        ? Array.from({ length: SKELETON_COUNT }).map((_, i) => (
                              <li key={i} className="shrink-0 snap-start" style={SLIDE_STYLE}>
                                  <SkeletonTile />
                              </li>
                          ))
                        : cards.map((card) => (
                              <li key={card.id} className="shrink-0 snap-start" style={SLIDE_STYLE}>
                                  <GiftCardTile
                                      card={card}
                                      symbol={symbol}
                                      notified={notifiedIds.has(card.id)}
                                      onNotify={handleNotify}
                                  />
                              </li>
                          ))}
                </ul>
            </div>
        </section>
    );
}