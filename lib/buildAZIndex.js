// lib/buildAZIndex.js
// Replaces buildAZMap. Runs on the server (getStaticProps), so the browser never sorts or buckets.

const ROUTES = {
    product: "/product",
    "gift-card": "/product", // point gift cards at their own route here if they have one
}
export const hrefFor = (it) => `${ROUTES[it.type] ?? "/product"}/${encodeURIComponent(it.slug)}`

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" })

// "Élite" -> E, "7 Days to Die" / "#1 Game" -> "#"
const bucketOf = (title) => {
    const c = title.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "")[0]?.toUpperCase()
    return c && c >= "A" && c <= "Z" ? c : "#"
}

export function buildAZIndex(items) {
    const seen = new Set()
    const buckets = new Map()

    for (const it of items) {
        if (!it?.title || !it?.slug) continue
        const href = hrefFor(it)
        if (seen.has(href)) continue // products and gift cards can overlap
        seen.add(href)

        const letter = bucketOf(it.title)
        if (!buckets.has(letter)) buckets.set(letter, [])
        buckets.get(letter).push({ name: it.title, href, type: it.type }) // keep the payload small
    }

    return [...buckets.entries()]
        .sort(([a], [b]) => (a === "#" ? -1 : b === "#" ? 1 : a < b ? -1 : 1))
        .map(([letter, list]) => ({
            letter,
            items: list.sort((a, b) => collator.compare(a.name, b.name)),
        }))
}

// Client-side: add the lowercase search string once instead of on every keystroke.
export const hydrateIndex = (index) =>
    index.map((s) => ({
        letter: s.letter,
        items: s.items.map((it) => ({ ...it, lower: it.name.toLowerCase() })),
    }))

const tokenize = (q) => q.toLowerCase().trim().split(/\s+/).filter(Boolean)

export function filterIndex(index, query, type = "all") {
    const tokens = tokenize(query)
    if (!tokens.length && type === "all") return index // same reference -> memoized children skip work
    const out = []
    for (const section of index) {
        const items = section.items.filter(
            (it) => (type === "all" || it.type === type) && tokens.every((t) => it.lower.includes(t))
        )
        if (!items.length) continue
        out.push(items.length === section.items.length ? section : { letter: section.letter, items })
    }
    return out
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Use with String.split: odd indexes of the result are the matches.
export function buildHighlighter(query) {
    const tokens = tokenize(query)
    return tokens.length ? new RegExp(`(${tokens.map(escape).join("|")})`, "gi") : null
}