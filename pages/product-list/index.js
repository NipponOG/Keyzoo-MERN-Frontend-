// pages/products.js  (use your existing file name for this page)
import { useDeferredValue, useMemo, useState } from "react"
import Head from "next/head"
import AZNav from "@/components/AZNav"
import AZDirectory from "@/components/AZDirectory"
import AZSearch from "@/components/AZSearch"
import { apiFetch } from "@/lib/api"
import { buildAZIndex, hydrateIndex, filterIndex, buildHighlighter } from "@/lib/buildAZIndex"
import { useActiveLetter } from "@/hook/useActiveLetter"

// Built at build time and refreshed in the background every 10 minutes:
// no loading spinner, no layout shift, and the full list is in the HTML for search engines.
// If the API fails during a refresh, Next keeps serving the last good page (a thrown error is intentional).
export async function getStaticProps() {
    const [productsJson, giftCardsJson] = await Promise.all([
        apiFetch("/products/catalog"),
        apiFetch("/gift-cards/catalog"),
    ])

    const items = [
        ...(productsJson?.data || []).map((i) => ({ ...i, type: "product" })),
        ...(giftCardsJson?.data || []).map((i) => ({ ...i, type: "gift-card" })),
    ]

    return { props: { sections: buildAZIndex(items) }, revalidate: 600 }
}

const FILTERS = [
    { id: "all", label: "All" },
    { id: "product", label: "Products" },
    { id: "gift-card", label: "Gift cards" },
]

export default function ProductCollectionListPage({ sections: raw }) {
    const [query, setQuery] = useState("")
    const [type, setType] = useState("all")
    const deferred = useDeferredValue(query) // typing stays instant on large catalogs

    const index = useMemo(() => hydrateIndex(raw), [raw])

    const counts = useMemo(() => {
        const c = { all: 0, product: 0, "gift-card": 0 }
        for (const s of index) for (const it of s.items) (c.all++, c[it.type]++)
        return c
    }, [index])

    const { sections, total, re } = useMemo(() => {
        const sections = filterIndex(index, deferred, type)
        return {
            sections,
            total: sections.reduce((n, s) => n + s.items.length, 0),
            re: buildHighlighter(deferred),
        }
    }, [index, deferred, type])

    const letters = useMemo(() => sections.map((s) => s.letter), [sections])
    const available = useMemo(() => new Set(letters), [letters])
    const { active, select } = useActiveLetter(letters)

    const q = deferred.trim()
    const showSummary = q || type !== "all"
    const showFilters = counts.product > 0 && counts["gift-card"] > 0

    return (
        <>
            <Head>
                <title>All Products A–Z | Keyzoo</title>
                <meta name="description" content="Browse every game and gift card on Keyzoo, listed alphabetically." />
            </Head>

            <section className="min-h-screen text-white">
                <div className="mx-auto max-w-7xl px-6 py-16">
                    <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-3xl font-semibold tracking-tight">All Listed Products</h1>
                            <p className="mt-1 text-white/50">{counts.all.toLocaleString()} listings</p>
                        </div>
                        <AZSearch
                            value={query}
                            onChange={setQuery}
                            placeholder="Search products"
                            label="Search products"
                        />
                    </div>

                    {showFilters && (
                        <div className="mb-6 flex gap-2" role="group" aria-label="Filter by type">
                            {FILTERS.map((f) => (
                                <button
                                    key={f.id}
                                    type="button"
                                    aria-pressed={type === f.id}
                                    onClick={() => setType(f.id)}
                                    className={`rounded-full border px-4 py-1.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${type === f.id
                                            ? "border-blue-400/40 bg-blue-500/15 text-blue-300"
                                            : "border-white/10 text-white/60 hover:text-white"
                                        }`}
                                >
                                    {f.label} <span className="text-white/40">{counts[f.id].toLocaleString()}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    <AZNav active={active} available={available} onSelect={select} />

                    <p aria-live="polite" className="mb-4 min-h-5 text-sm text-white/50">
                        {showSummary
                            ? `${total.toLocaleString()} ${total === 1 ? "result" : "results"}${q ? ` for “${q}”` : ""}`
                            : ""}
                    </p>

                    {sections.length ? (
                        <AZDirectory sections={sections} re={re} />
                    ) : (
                        <div className="border-t border-white/10 py-16">
                            {counts.all === 0 ? (
                                <p className="text-xl font-medium">No products are listed yet.</p>
                            ) : (
                                <>
                                    <p className="text-xl font-medium">Nothing matches{q ? ` “${q}”` : " this filter"}</p>
                                    <p className="mt-2 text-white/60">Try a shorter search or a different filter.</p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setQuery("")
                                            setType("all")
                                        }}
                                        className="mt-5 rounded-lg bg-white/10 px-4 py-2 hover:bg-white/15"
                                    >
                                        Reset search and filters
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </section>
        </>
    )
}