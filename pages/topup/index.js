import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { FiSearch } from "react-icons/fi";
import { getTopups } from "@/lib/topups";

const STEPS = [
    ["Choose your game", "Find the game or app you want to recharge."],
    ["Pick a pack", "Select the amount of in-game currency you need."],
    ["Enter account details", "Add your player ID exactly as it appears in the game."],
    ["Pay your way", "Choose a payment method and confirm your order."],
];

export async function getStaticProps() {
    const items = (await getTopups()).map(({ slug, name, category, unit, colors, image, packs }) => ({
        slug, name, category, unit, colors, image, from: Math.min(...packs.map((p) => p.price)),
    }));
    return { props: { items }, revalidate: 300 };
}

export default function TopupsHome({ items }) {
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const categories = ["All", ...new Set(items.map((i) => i.category))];
    const shown = items.filter(
        (i) => (category === "All" || i.category === category) && i.name.toLowerCase().includes(query.trim().toLowerCase())
    );

    return (
        <>
            <Head>
                <title>Game Top-ups | Keyzoo</title>
                <meta name="description" content="Top up PUBG Mobile, Free Fire, Mobile Legends and more on Keyzoo." />
            </Head>
            <main className="min-h-screen bg-[#0b0a0f] bg-[radial-gradient(ellipse_80%_40%_at_50%_0%,rgba(124,77,255,0.2),transparent_70%)] px-4 pb-20 text-white sm:px-6">
                <div className="mx-auto max-w-6xl">
                    <header className="py-14 text-center sm:py-20">
                        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
                            Game <span className="bg-gradient-to-r from-violet-200 via-violet-400 to-indigo-300 bg-clip-text text-transparent">top-ups</span>
                        </h1>
                        <p className="mt-4 text-white/55">Pick your game, enter your ID and choose a pack.</p>
                        <label className="mx-auto mt-8 flex max-w-md items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-3 focus-within:border-violet-400">
                            <FiSearch className="text-white/40" />
                            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search games" aria-label="Search games" className="w-full bg-transparent text-sm outline-none placeholder:text-white/35" />
                        </label>
                    </header>

                    <div className="mb-8 flex gap-2 overflow-x-auto pb-1">
                        {categories.map((c) => (
                            <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c}
                                className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${category === c ? "border-white bg-white text-black" : "border-white/10 text-white/60 hover:text-white"}`}>
                                {c}
                            </button>
                        ))}
                    </div>

                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {shown.map((item) => (
                            <li key={item.slug}>
                                <Link href={`/topup/${item.slug}`} className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-violet-400/50">
                                    <div className="relative flex aspect-[4/3] items-center justify-center" style={{ background: `linear-gradient(145deg, ${item.colors[0]}, ${item.colors[1]})` }}>
                                        {item.image ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={item.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                                        ) : (
                                            <span aria-hidden="true" className="text-5xl font-black text-white/90 transition group-hover:scale-110">{item.name.charAt(0)}</span>
                                        )}
                                    </div>
                                    <div className="p-4">
                                        <h2 className="truncate text-sm font-semibold sm:text-base">{item.name}</h2>
                                        <p className="mt-1 text-xs text-white/45">{item.unit} from <span className="text-violet-300">₹{item.from.toLocaleString("en-IN")}</span></p>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    {shown.length === 0 && <p className="py-16 text-center text-white/45">No games match your search.</p>}

                    <h2 className="mt-20 text-center text-2xl font-semibold sm:text-3xl">How direct top-up works</h2>
                    <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {STEPS.map(([title, text], n) => (
                            <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 font-bold text-violet-300">{n + 1}</span>
                                <h3 className="mt-4 font-semibold">{title}</h3>
                                <p className="mt-2 text-sm text-white/55">{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </main>
        </>
    );
}