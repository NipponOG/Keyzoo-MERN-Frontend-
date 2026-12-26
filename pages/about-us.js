import Head from "next/head"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { ChevronDown, CreditCard, Gamepad2, Gift, Globe2, KeyRound, Repeat, ShieldCheck, Store, TrendingUp, Wallet, Zap, BadgeCheck, Tag } from "lucide-react"

// Add only real Keyzoo investors: { name: "Name", logo: "/investors/name.png" }
// While this list is empty, the section and its dot stay hidden.
const INVESTORS = []

const BUY = [
    [Tag, "Fair prices", "Games and digital goods at prices that are easy on your wallet."],
    [Zap, "Quick delivery", "Check out and get your key without the wait."],
    [Globe2, "Your currency", "See prices and pay in the currency you know."],
    [CreditCard, "Ways to pay", "Choose the payment method that suits you."],
    [BadgeCheck, "Support when needed", "If a purchase goes wrong, raise a ticket and we’ll help."],
]

const SELL = [
    [Store, "List your products", "Set up your store and offer your digital goods."],
    [TrendingUp, "Reach gamers", "Put your offers in front of people looking for games."],
    [ShieldCheck, "Seller protection", "Clear processes to help handle disputes fairly."],
    [Wallet, "Payouts", "Track your earnings and withdraw them from your account."],
]

const SECTIONS = [
    ["about", "About Keyzoo"],
    ["buy", "Why buy on Keyzoo"],
    ["sell", "Sell on Keyzoo"],
    ...(INVESTORS.length ? [["investors", "Our investors"]] : []),
]

const RINGS = [
    { size: 100, seconds: 55, tiles: [[Gamepad2, 0], [Gift, 180]] },
    { size: 125, seconds: 45, tiles: [[KeyRound, 90], [Repeat, 270]] },
    { size: 75, seconds: 70, reverse: true, tiles: [] },
]

// Plain CSS animation: no animation library, and it stops when the hero is off screen
function Orbit({ paused }) {
    return (
        <div aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(90vw,calc((var(--h)_-_4rem)/1.25),720px)] -translate-x-1/2 -translate-y-1/2 opacity-30 sm:opacity-100 ${paused ? "kz-paused" : ""}`}>
            {RINGS.map(({ size, seconds, reverse, tiles }) => (
                <div key={size} className="absolute rounded-full border border-white/[0.07]" style={{ inset: `${(100 - size) / 2}%` }}>
                    <div className="kz-spin absolute inset-0" style={{ "--t": `${seconds}s`, "--dir": reverse ? "reverse" : "normal" }}>
                        {tiles.map(([Icon, angle]) => (
                            <div key={angle} className="absolute inset-0" style={{ transform: `rotate(${angle}deg)` }}>
                                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                                    <div style={{ transform: `rotate(${-angle}deg)` }}>
                                        <div className="kz-spin flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#15131d] text-violet-300 shadow-[0_8px_30px_rgba(0,0,0,0.5)]" style={{ "--t": `${seconds}s`, "--dir": reverse ? "normal" : "reverse" }}>
                                            <Icon size={22} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    )
}

function Panel({ id, className = "", children }) {
    return (
        <section id={id} className={`relative flex min-h-[var(--h)] snap-start flex-col items-center justify-center px-6 py-8 ${className}`}>
            {children}
        </section>
    )
}

function Features({ title, intro, items }) {
    return (
        <div className="w-full max-w-5xl">
            <h2 className="text-center text-3xl font-semibold tracking-tight md:text-5xl">{title}</h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-white/55">{intro}</p>
            <ul className="mt-8 flex flex-wrap justify-center gap-4">
                {items.map(([Icon, heading, text]) => (
                    <li key={heading} className="w-full rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 transition-colors hover:border-violet-400/40 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]">
                        <Icon className="text-violet-300" aria-hidden="true" />
                        <h3 className="mt-3 font-semibold">{heading}</h3>
                        <p className="mt-2 text-sm leading-6 text-white/55">{text}</p>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function AboutUs() {
    const scrollerRef = useRef(null)
    const [active, setActive] = useState("about")

    // Each section is exactly the space left under the site header, whatever its height
    useEffect(() => {
        const el = scrollerRef.current
        const fit = () => {
            const top = el.getBoundingClientRect().top + window.scrollY
            el.style.setProperty("--h", `${window.innerHeight - top}px`)
        }
        fit()
        const resize = new ResizeObserver(fit) // also catches the header changing height
        resize.observe(document.body)
        window.addEventListener("resize", fit)
        return () => {
            resize.disconnect()
            window.removeEventListener("resize", fit)
        }
    }, [])

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { root: scrollerRef.current, rootMargin: "-45% 0px -45% 0px" }
        )
        scrollerRef.current.querySelectorAll("section[id]").forEach((el) => observer.observe(el))
        return () => observer.disconnect()
    }, [])

    return (
        <main ref={scrollerRef} className="no-scrollbar relative h-[var(--h)] w-full snap-y snap-proximity [--h:calc(100svh_-_110px)] lg:snap-mandatory overflow-y-auto overflow-x-hidden scroll-smooth bg-[#0b0a0f] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(124,77,255,0.22),transparent_70%)] text-white motion-reduce:scroll-auto dark:text-white">
            <Head>
                <title>About Keyzoo</title>
                <meta name="description" content="Keyzoo is a digital marketplace for games, gift cards, DLCs and subscriptions." />
            </Head>

            <nav aria-label="Page sections" className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 md:flex">
                {SECTIONS.map(([id, label]) => (
                    <a key={id} href={`#${id}`} aria-label={label} title={label} aria-current={active === id ? "true" : undefined} className="flex h-6 w-6 items-center justify-center">
                        <span className={`w-2 rounded-full transition-all ${active === id ? "h-6 bg-violet-400" : "h-2 bg-white/20"}`} />
                    </a>
                ))}
            </nav>

            <Panel id="about" className="overflow-hidden text-center">
                <Orbit paused={active !== "about"} />
                <div className="relative max-w-xl">
                    <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">
                        Your <span className="bg-gradient-to-r from-violet-200 via-violet-400 to-indigo-300 bg-clip-text text-transparent">one-stop shop</span> for gaming.
                    </h1>
                    <p className="mt-6 text-white/60 sm:text-lg">
                        Games, gift cards, DLCs and subscriptions in one digital marketplace.
                    </p>
                    <Link href="/store" className="mt-8 inline-block rounded-lg bg-white px-8 py-3 text-sm font-semibold text-[#0b0a0f] shadow-[0_8px_40px_rgba(139,92,246,0.35)] transition-colors hover:bg-violet-100">
                        Visit our store
                    </Link>
                </div>
                <a href="#buy" aria-label="Scroll to next section" className="absolute bottom-6 rounded-full border border-white/15 p-2 text-white/70">
                    <ChevronDown size={20} />
                </a>
            </Panel>

            <Panel id="buy">
                <Features title="Buy on Keyzoo" intro="Digital goods for your games, without the hassle." items={BUY} />
            </Panel>

            <Panel id="sell">
                <Features title="Sell on Keyzoo" intro="Bring your digital products to a gaming audience." items={SELL} />
            </Panel>

            {INVESTORS.length > 0 && (
                <Panel id="investors">
                    <h2 className="mb-14 text-3xl font-semibold md:text-5xl">Our investors</h2>
                    <ul className="flex flex-wrap justify-center gap-14">
                        {INVESTORS.map(({ name, logo }) => (
                            <li key={name} className="relative h-14 w-44">
                                <Image src={logo} alt={name} fill sizes="176px" className="object-contain" />
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}

            <style jsx global>{`
                .kz-spin { animation: kz-spin var(--t) linear infinite var(--dir); }
                .kz-paused .kz-spin { animation-play-state: paused; }
                @keyframes kz-spin { to { transform: rotate(360deg); } }
                @media (prefers-reduced-motion: reduce) { .kz-spin { animation: none; } }
            `}</style>
        </main>
    )
}