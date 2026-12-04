// lib/azIndex.js
// Built once at module load: lowercase strings and hrefs are never recomputed while typing.
import { azData } from "@/data/azData"

const slug = (s) =>
    s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// Change this to match your real routes.
const hrefFor = (name) => `/explore/${slug(name)}`

export const AZ_INDEX = Object.keys(azData)
    .sort()
    .filter((letter) => azData[letter]?.length)
    .map((letter) => ({
        letter,
        items: azData[letter].map((name) => ({ name, lower: name.toLowerCase(), href: hrefFor(name) })),
    }))

const tokenize = (q) => q.toLowerCase().trim().split(/\s+/).filter(Boolean)

// Every word typed must appear somewhere in the title ("games like gta" works in any order).
export function filterIndex(index, query) {
    const tokens = tokenize(query)
    if (!tokens.length) return index // same reference -> memoized children skip re-render
    const out = []
    for (const section of index) {
        const items = section.items.filter((it) => tokens.every((t) => it.lower.includes(t)))
        if (items.length) out.push({ letter: section.letter, items })
    }
    return out
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Regex used with String.split: odd indexes of the result are the matches.
export function buildHighlighter(query) {
    const tokens = tokenize(query)
    return tokens.length ? new RegExp(`(${tokens.map(escape).join("|")})`, "gi") : null
}