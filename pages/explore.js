// pages/explore.js
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import Head from "next/head"
import AZNav from "@/components/AZNav"
import AZDirectory from "@/components/AZDirectory"
import { AZ_INDEX, filterIndex, buildHighlighter } from "@/lib/azIndex"
import { useActiveLetter } from "@/hook/useActiveLetter"

export default function ExplorePage() {
    const [query, setQuery] = useState("")
    const deferred = useDeferredValue(query) // input stays instant; list updates at lower priority
    const inputRef = useRef(null)

    const { sections, total, re } = useMemo(() => {
        const sections = filterIndex(AZ_INDEX, deferred)
        return {
            sections,
            total: sections.reduce((n, s) => n + s.items.length, 0),
            re: buildHighlighter(deferred),
        }
    }, [deferred])

    const letters = useMemo(() => sections.map((s) => s.letter), [sections])
    const available = useMemo(() => new Set(letters), [letters])
    const { active, select } = useActiveLetter(letters)

    // Press "/" anywhere to search.
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "/" || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return
            e.preventDefault()
            inputRef.current?.focus()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    const searching = deferred.trim().length > 0

    return (
        <>
            <Head>
                <title>Explore Games & Categories | Keyzoo</title>
            </Head>

            <section className="min-h-screen text-white">
                <div className="mx-auto max-w-7xl px-6 py-16">
                    <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <h1 className="text-3xl font-semibold tracking-tight">Explore Games & Categories</h1>

                        <div className="relative w-full max-w-md">
                            <input
                                ref={inputRef}
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search games, publishers, categories"
                                aria-label="Search games, publishers and categories"
                                className="w-full rounded-lg border border-white/10 bg-[#151515] px-4 py-2.5 pr-12 text-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/60 [&::-webkit-search-cancel-button]:hidden"
                            />
                            {query ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery("")
                                        inputRef.current?.focus()
                                    }}
                                    aria-label="Clear search"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-sm text-white/50 hover:text-white"
                                >
                                    Clear
                                </button>
                            ) : (
                                <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/15 px-1.5 text-sm text-white/40 md:block">
                                    /
                                </kbd>
                            )}
                        </div>
                    </div>

                    <AZNav active={active} available={available} onSelect={select} />

                    <p aria-live="polite" className="mb-4 min-h-5 text-sm text-white/50">
                        {searching ? `${total} ${total === 1 ? "result" : "results"} for “${deferred.trim()}”` : ""}
                    </p>

                    {sections.length ? (
                        <AZDirectory sections={sections} re={re} />
                    ) : (
                        <div className="border-t border-white/10 py-16">
                            <p className="text-xl font-medium">Nothing matches “{deferred.trim()}”</p>
                            <p className="mt-2 text-white/60">Try a game, publisher or category name, or a shorter search.</p>
                            <button
                                type="button"
                                onClick={() => setQuery("")}
                                className="mt-5 rounded-lg bg-white/10 px-4 py-2 hover:bg-white/15"
                            >
                                Clear search
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </>
    )
}