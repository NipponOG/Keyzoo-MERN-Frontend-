import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import styles from "@/styles/BannerCarousel.module.css";
import { useHeroSliders } from "@/lib/useHeroSliders";

/* ---------- Demo content: replace with your own ---------- */

export const demoSlides = [
    { id: "ronin", title: "Ashen Ronin", tag: "Pre-order", text: "One blade. One oath. A kingdom lost in the mist.", price: "₹3,499", oldPrice: "₹3,999", href: "#", scene: "ronin" },
    { id: "drift", title: "Neon Drift", tag: "New release", text: "Race the night through a city that never slows.", price: "₹1,899", oldPrice: "₹2,499", href: "#", scene: "city" },
    { id: "salvage", title: "Star Salvage", tag: "Trending", text: "Strip dead fleets and make it home alive.", price: "₹1,299", oldPrice: "₹1,799", href: "#", scene: "space" },
    { id: "peaks", title: "Ember Peaks", tag: "-40% today", text: "Climb a waking volcano before it climbs you.", price: "₹899", oldPrice: "₹1,499", href: "#", scene: "peaks" },
    { id: "pitch", title: "Wild Pitch 27", tag: "Sports", text: "Build the squad. Own the touchline.", price: "₹2,199", oldPrice: "₹2,999", href: "#", scene: "pitch" },
];

export const demoTiles = [
    { name: "Gift Cards", label: "Shop", href: "#", colors: ["#7b1fa2", "#e0448a"], icon: "gift" },
    { name: "Random Game Keys", label: "Games", href: "#", colors: ["#6b4a0c", "#17120a"], icon: "key" },
    { name: "Subscriptions", label: "Monthly", href: "#", colors: ["#0f7a3b", "#06381d"], icon: "loop" },
    { name: "Top-ups", label: "Instant", href: "#", colors: ["#1565d8", "#0a2c6b"], icon: "bolt" },
];

/* ---------- Placeholder artwork (used when a slide has no image) ---------- */

const PALETTES = {
    ronin: ["#9fb0b8", "#34434d", "#0c1216", "#e8eef0"],
    city: ["#ff9a76", "#8a3ea8", "#17102e", "#ffe3a3"],
    space: ["#1d6f8f", "#142a55", "#060a18", "#8ff3e0"],
    peaks: ["#ffb347", "#c0392b", "#240b10", "#fff0b3"],
    pitch: ["#7fd1ff", "#2e8b57", "#07210f", "#ffffff"],
};

/** Seeded random numbers, so server and browser draw the same picture. */
function seeded(seed) {
    let r = seed;
    return () => (r = (r * 16807) % 2147483647) / 2147483647;
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

function draw(scene) {
    const [, mid, dark, light] = PALETTES[scene];
    const rnd = seeded(Object.keys(PALETTES).indexOf(scene) * 97 + 13);
    const ridge = (y, amp, fill, opacity = 1) => {
        let d = `M0 600V${y}`;
        for (let x = 0; x <= 1000; x += 100) d += `L${x} ${y - rnd() * amp}`;
        return <path d={`${d}V600Z`} fill={fill} opacity={opacity} />;
    };

    switch (scene) {
        case "ronin":
            return (
                <>
                    <circle cx="610" cy="170" r="105" fill={light} opacity=".5" />
                    {ridge(390, 150, mid, 0.55)}
                    {ridge(480, 90, mid)}
                    {range(90).map((k) => (
                        <path key={k} d={`M${rnd() * 1000} ${rnd() * 600}l-8 28`} stroke={light} opacity=".25" />
                    ))}
                    <g fill={dark}>
                        <path d="M520 245Q610 225 645 165Q680 225 770 245Q650 275 520 245Z" />
                        <ellipse cx="645" cy="265" rx="38" ry="35" />
                        <path d="M600 290Q540 330 515 600H790Q770 380 700 295Z" />
                        <path d="M770 135l16 12-235 300-14-11z" />
                        <path d="M752 150l52 40-8 10-52-40z" />
                    </g>
                </>
            );
        case "city":
            return (
                <>
                    <circle cx="520" cy="270" r="140" fill={light} />
                    {range(6).map((k) => (
                        <rect key={k} x="370" y={290 + k * 22} width="300" height={3 + k * 1.6} fill={mid} />
                    ))}
                    {range(18).map((k) => {
                        const h = 90 + rnd() * 220;
                        const x = k * 58 - 10;
                        return (
                            <g key={k}>
                                <rect x={x} y={440 - h} width="48" height={h} fill={dark} opacity=".92" />
                                {range(5).map((j) => (
                                    <rect key={j} x={x + 8 + (j % 2) * 18} y={455 - h + j * 24} width="8" height="10" fill={light} opacity={rnd() * 0.8} />
                                ))}
                            </g>
                        );
                    })}
                    <rect y="430" width="1000" height="170" fill={dark} />
                    {range(9).map((k) => (
                        <path key={k} d={`M500 430L${k * 250 - 500} 600`} stroke="#ff5fd2" strokeWidth="2" opacity=".7" />
                    ))}
                </>
            );
        case "space":
            return (
                <>
                    {range(130).map((k) => (
                        <circle key={k} cx={rnd() * 1000} cy={rnd() * 600} r={rnd() * 2} fill="#fff" opacity={rnd()} />
                    ))}
                    <circle cx="690" cy="230" r="170" fill={mid} />
                    <circle cx="650" cy="190" r="170" fill={PALETTES.space[0]} opacity=".35" />
                    <ellipse cx="690" cy="235" rx="290" ry="52" fill="none" stroke={light} strokeWidth="9" opacity=".65" transform="rotate(-18 690 235)" />
                    <path d="M300 300l190 55-125 15-35 55-15-60-75-12z" fill={light} />
                    <path d="M240 345L40 335 238 360z" fill={light} opacity=".5" />
                </>
            );
        case "peaks":
            return (
                <>
                    <circle cx="500" cy="185" r="85" fill={light} opacity=".85" />
                    {ridge(380, 140, mid, 0.8)}
                    <path d="M180 600L440 220L500 250L560 220L830 600Z" fill={dark} />
                    <path d="M455 228l45 22 42-22-22 105-14-45-18 130-12-125z" fill="#ff7a29" />
                    {ridge(540, 70, dark)}
                    {range(60).map((k) => (
                        <circle key={k} cx={250 + rnd() * 500} cy={rnd() * 320} r={1 + rnd() * 3} fill={light} opacity={rnd()} />
                    ))}
                </>
            );
        case "pitch":
            return (
                <>
                    {range(260).map((k) => (
                        <circle key={k} cx={rnd() * 1000} cy={190 + rnd() * 150} r="5" fill={rnd() > 0.5 ? light : mid} opacity=".5" />
                    ))}
                    <rect y="340" width="1000" height="260" fill={mid} />
                    {range(6).map((k) => (
                        <path key={k} d={`M${k * 190} 340h95L${k * 300 - 300} 600h-150z`} fill="#fff" opacity=".07" />
                    ))}
                    <ellipse cx="500" cy="480" rx="210" ry="65" fill="none" stroke="#fff" strokeWidth="4" opacity=".6" />
                    <circle cx="500" cy="395" r="62" fill="#fff" />
                    <path d="M500 365l29 21-11 34h-36l-11-34z" fill={dark} />
                    {[170, 830].map((x) => (
                        <g key={x}>
                            <path d={`M${x} 340V80`} stroke={dark} strokeWidth="9" />
                            <circle cx={x} cy="80" r="75" fill="#fff" opacity=".22" />
                            <rect x={x - 35} y="62" width="70" height="32" rx="5" fill="#fff" />
                        </g>
                    ))}
                </>
            );
    }
}

const Artwork = memo(function Artwork({ scene, className }) {
    const id = useId();
    const [sky, mid, dark] = PALETTES[scene];
    return (
        <svg className={className} viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id={id} x2="0" y2="1">
                    <stop stopColor={sky} />
                    <stop offset=".6" stopColor={mid} />
                    <stop offset="1" stopColor={dark} />
                </linearGradient>
            </defs>
            <rect width="1000" height="600" fill={`url(#${id})`} />
            {draw(scene)}
        </svg>
    );
});

/* ---------- Carousel ---------- */

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange) {
    const query = window.matchMedia(REDUCED);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

/** Signed distance of card i from the centre card, in a loop of n cards. */
function offsetOf(i, index, n) {
    const o = (((i - index) % n) + n) % n;
    return o > n / 2 ? o - n : o;
}

export default function BannerCarousel({ slides: slidesProp, delay = 5000, autoPlay = true, className = "" }) {

    const remote = useHeroSliders({ enabled: slidesProp === undefined });
    const slides = slidesProp ?? remote.slides;
    const count = slides.length;
    // Repeat the slides so the loop always has cards on both sides.
    const total = count ? count * Math.ceil(7 / count) : 0;

    const [position, setPosition] = useState({ index: 0, previous: 0 });
    const [choice, setChoice] = useState(null);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [dragStart, setDragStart] = useState(null);
    const swiped = useRef(false);

    const reducedMotion = useSyncExternalStore(
        subscribeMotion,
        () => window.matchMedia(REDUCED).matches,
        () => false,
    );
    const playing = choice ?? (autoPlay && !reducedMotion);
    const paused = !playing || hovered || focused || dragStart !== null;

    const index = total ? position.index % total : 0;
    const active = count ? index % count : 0;

    const step = (amount) =>
        setPosition((p) => ({ previous: p.index, index: (((p.index + amount) % total) + total) % total }));

    const showBanner = (k) => {
        let d = k - active;
        if (d > count / 2) d -= count;
        if (d < -count / 2) d += count;
        if (d) step(d);
    };

    // Swipe and mouse drag. Listens on window so a release outside still counts.
    useEffect(() => {
        if (dragStart === null) return;
        const end = (e) => {
            const dx = e.clientX - dragStart;
            if (e.type === "pointerup" && Math.abs(dx) > 45) {
                swiped.current = true;
                setPosition((p) => ({ previous: p.index, index: (p.index + (dx < 0 ? 1 : total - 1)) % total }));
            }
            setDragStart(null);
        };
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
        return () => {
            window.removeEventListener("pointerup", end);
            window.removeEventListener("pointercancel", end);
        };
    }, [dragStart, total]);

    if (!count) return null;

    const onKeyDown = (e) => {
        if (count < 2) return;
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
    };

    const onCardClick = (e, i) => {
        if (swiped.current) {
            e.preventDefault();
        } else if (i !== index) {
            e.preventDefault();
            step(offsetOf(i, index, total));
        }
    };

    return (
        <section
            className={`${styles.root} ${className}`}
            aria-roledescription="carousel"
            aria-label="Featured"
            onKeyDown={onKeyDown}
            onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
            }}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
        >
            <div className={styles.viewport}>
                <div
                    className={`${styles.stage} ${dragStart !== null ? styles.dragging : ""}`}
                    tabIndex={0}
                    onPointerDown={(e) => {
                        swiped.current = false;
                        if (count > 1 && e.button === 0) setDragStart(e.clientX);
                    }}
                    onDragStart={(e) => e.preventDefault()}
                >
                    {Array.from({ length: total }, (_, i) => {
                        const slide = slides[i % count];
                        const offset = offsetOf(i, index, total);
                        const jumped = Math.abs(offset - offsetOf(i, position.previous % total, total)) > total / 2;
                        const isActive = offset === 0;
                        const cardStyle = {
                            "--offset": offset,
                            "--side": Math.sign(offset),
                            "--steps": Math.max(Math.abs(offset) - 1, 0),
                        };

                        return (
                            <article
                                key={`${slide.id}-${i}`}
                                className={[
                                    styles.slide,
                                    isActive ? styles.active : "",
                                    jumped ? styles.jump : "",
                                    Math.abs(offset) > 3 ? styles.hidden : "",
                                ].join(" ")}
                                style={cardStyle}
                                aria-roledescription="slide"
                                aria-hidden={!isActive}
                                onClick={(e) => onCardClick(e, i)}
                            >
                                {slide.image ? (
                                    <>
                                        {/* Landscape banner: shown on the centre card */}
                                        <Image
                                            className={styles.art}
                                            src={slide.image}
                                            alt=""
                                            fill
                                            sizes="(max-width: 699px) 100vw, 905px"
                                            loading={i === 0 ? "eager" : "lazy"}
                                            draggable={false}
                                            style={{ opacity: isActive || !slide.sideImage ? 1 : 0, transition: "opacity .4s" }}
                                        />
                                        {/* Portrait art: shown on the side cards */}
                                        {slide.sideImage && (
                                            <Image
                                                className={styles.art}
                                                src={slide.sideImage}
                                                alt=""
                                                fill
                                                sizes="260px"
                                                loading="lazy"
                                                draggable={false}
                                                style={{ opacity: isActive ? 0 : 1, transition: "opacity .4s" }}
                                            />
                                        )}
                                    </>
                                ) : (
                                    <Artwork className={styles.art} scene={slide.scene ?? "ronin"} />
                                )}

                                {/* Portrait art already has the title baked in, so skip the text label */}
                                {!slide.sideImage && <div className={styles.sideTitle}>{slide.title}</div>}

                                <div className={styles.sideTitle}>{slide.title}</div>
                                <div className={styles.content}>
                                    <span className={styles.tag}>{slide.tag}</span>
                                    <h2 className={styles.title}>{slide.title}</h2>
                                    <p className={styles.text}>{slide.text}</p>
                                    <div className={styles.cta}>
                                        <Link className={styles.buy} href={slide.href} tabIndex={isActive ? 0 : -1} draggable={false}>
                                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                                                <path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2" />
                                            </svg>
                                            Buy now
                                        </Link>
                                        <span className={styles.price}>
                                            {slide.price}
                                            {slide.oldPrice && <s>{slide.oldPrice}</s>}
                                        </span>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
                {count > 1 &&
                    ([-1, 1]).map((direction) => (
                        <button
                            key={direction}
                            type="button"
                            className={`${styles.arrow} ${direction < 0 ? styles.prev : styles.next}`}
                            aria-label={direction < 0 ? "Previous slide" : "Next slide"}
                            onClick={() => step(direction)}
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                                <path d={direction < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
                            </svg>
                        </button>
                    ))}
            </div>

            {count > 1 && (
                <div className={styles.controls}>
                    {slides.map((slide, k) => (
                        <button
                            key={slide.id}
                            type="button"
                            className={`${styles.dot} ${k === active ? styles.dotActive : ""}`}
                            aria-label={`Show ${slide.title}`}
                            aria-current={k === active}
                            onClick={() => showBanner(k)}
                        >
                            {k === active && (
                                // The progress bar is the timer: when it fills, move on.
                                <span
                                    key={index}
                                    className={playing ? styles.progress : styles.full}
                                    style={{ animationDuration: `${delay}ms`, animationPlayState: paused ? "paused" : "running" }}
                                    onAnimationEnd={() => step(1)}
                                />
                            )}
                        </button>
                    ))}
                    <button
                        type="button"
                        className={styles.toggle}
                        aria-label={playing ? "Pause autoplay" : "Start autoplay"}
                        onClick={() => setChoice(!playing)}
                    >
                        {playing ? "❚❚" : "▶"}
                    </button>
                </div>
            )}
        </section>
    );
}

/* ---------- Category tiles ---------- */

const ICONS = {
    gift: "M25 45h80v65H25zM18 30h94v18H18zM65 30v80M65 30C35 30 38 5 52 10s13 20 13 20 0-15 14-20 18 20-14 20",
    key: "M21 55a24 24 0 1048 0a24 24 0 10-48 0M62 72l45 45M88 98l14-14M100 110l12-12",
    loop: "M30 60a36 36 0 0165-18M100 20v25H75M100 70a36 36 0 01-65 18M30 110V85h25",
    bolt: "M72 12L30 74h30l-8 44 48-66H68z",
};

const DEFAULT_TILE_COLORS = ["#7b1fa2", "#e0448a"];

export function CategoryTiles({ tiles: tilesProp, className = "" }) {

    const [fetchedTiles, setFetchedTiles] = useState([]);
    const [loading, setLoading] = useState(tilesProp === undefined);

    useEffect(() => {
        // If tiles are supplied through props, don't fetch from the API.
        if (tilesProp !== undefined) {
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        async function fetchCategoryTiles() {
            try {
                setLoading(true);

                const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

                if (!apiUrl) {
                    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
                }

                const response = await fetch(
                    `${apiUrl}/category-tiles`,
                    {
                        method: "GET",
                        signal: controller.signal,
                        headers: {
                            Accept: "application/json",
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch category tiles (${response.status}).`
                    );
                }

                const result = await response.json();

                if (!result?.success || !Array.isArray(result.data)) {
                    throw new Error("Invalid category tiles API response.");
                }

                const normalizedTiles = result.data.map((tile) => ({
                    id: tile._id,
                    name: tile.name,
                    label: tile.label,
                    href: tile.link || "#",
                    colors:
                        Array.isArray(tile.colors) && tile.colors.length === 2
                            ? tile.colors
                            : DEFAULT_TILE_COLORS,
                    icon: ICONS[tile.icon] ? tile.icon : "gift",
                }));

                if (!controller.signal.aborted) {
                    setFetchedTiles(normalizedTiles);
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Failed to fetch category tiles:", error);
                    setFetchedTiles([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchCategoryTiles();

        return () => controller.abort();
    }, [tilesProp]);

    const tiles = tilesProp ?? fetchedTiles;

    if (loading || !tiles.length) {
        return null;
    }

    return (
        <nav
            className={`${styles.tiles} ${className}`}
            aria-label="Categories"
        >
            {tiles.map((tile) => (
                <Link
                    key={tile.id || tile._id || tile.name}
                    href={tile.href || tile.link || "#"}
                    className={styles.tile}
                    style={{
                        "--a": tile.colors?.[0] || DEFAULT_TILE_COLORS[0],
                        "--b": tile.colors?.[1] || DEFAULT_TILE_COLORS[1],
                    }}
                >
                    <b>{tile.name}</b>

                    <svg viewBox="0 0 130 130" aria-hidden="true">
                        <path d={ICONS[tile.icon] || ICONS.gift} />
                    </svg>

                    <span>{tile.label}</span>
                </Link>
            ))}
        </nav>
    );
}