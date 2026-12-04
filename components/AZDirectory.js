// components/AZDirectory.js
import { memo } from "react"
import Link from "next/link"

function Title({ name, re }) {
    if (!re) return name
    const parts = name.split(re)
    return parts.map((p, i) =>
        i % 2 ? (
            <mark key={i} className="bg-transparent font-medium text-blue-300">
                {p}
            </mark>
        ) : (
            p
        )
    )
}

const Section = memo(function Section({ letter, items, re }) {
    return (
        <section
            id={`section-${letter}`}
            data-letter={letter}
            aria-labelledby={`heading-${letter}`}
            // scroll-mt clears the sticky header + nav. content-visibility skips layout/paint for off-screen sections.
            className="scroll-mt-[190px] border-t border-white/10 py-8 md:grid md:grid-cols-[96px_1fr] md:gap-10 [content-visibility:auto] [contain-intrinsic-size:auto_260px]"
        >
            <div className="mb-4 flex items-baseline gap-3 md:mb-0 md:block">
                <h2 id={`heading-${letter}`} className="text-4xl font-semibold leading-none text-white">
                    {letter}
                </h2>
                <p className="text-sm text-white/40 md:mt-2">
                    {items.length} {items.length === 1 ? "page" : "pages"}
                </p>
            </div>

            <ul className="gap-x-12 sm:columns-2 lg:columns-3">
                {items.map((it) => (
                    <li key={it.href} className="break-inside-avoid">
                        {/* prefetch={false}: ~200 links in view would otherwise all prefetch in production */}
                        <Link
                            href={it.href}
                            prefetch={false}
                            className="block rounded-md py-1.5 text-base text-white/70 transition-colors hover:text-white focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                        >
                            <Title name={it.name} re={re} />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
})

function AZDirectory({ sections, re }) {
    return (
        <div>
            {sections.map((s) => (
                <Section key={s.letter} letter={s.letter} items={s.items} re={re} />
            ))}
        </div>
    )
}

export default memo(AZDirectory)