// components/legal/LegalLayout.js
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import s from "@/styles/LegalLayout.module.css"

const TABS = [
    { key: "terms", href: "/terms-and-conditions", label: "Terms & Conditions" },
    { key: "privacy", href: "/privacy-policy", label: "Privacy Policy" },
    { key: "refund", href: "/refund-policy", label: "Refund Policy" },
]

const pad = (i) => String(i + 1).padStart(2, "0")
const asClause = (c) => (typeof c === "string" ? { text: c } : c)

function readingMinutes(doc) {
    const words = doc.sections
        .flatMap((sec) => [
            ...(sec.clauses || []).flatMap((c) => {
                const { text, items = [] } = asClause(c)
                return [text, ...items]
            }),
            ...(sec.defs || []).flat(),
        ])
        .join(" ")
        .split(/\s+/).length
    return Math.max(1, Math.round(words / 220))
}

// One IntersectionObserver; a short lock stops the highlight flickering during a click-scroll.
function useActiveSection(ids) {
    const [active, setActive] = useState(ids[0])
    const lock = useRef(0)

    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => {
                if (performance.now() < lock.current) return
                for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
            },
            { rootMargin: "-15% 0px -75% 0px" }
        )
        ids.forEach((id) => {
            const el = document.getElementById(id)
            if (el) io.observe(el)
        })
        return () => io.disconnect()
    }, [ids])

    const jump = useCallback((e, id) => {
        const el = document.getElementById(id)
        if (!el) return
        e.preventDefault()
        e.currentTarget.closest("details")?.removeAttribute("open")
        lock.current = performance.now() + 800
        setActive(id)
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
        history.replaceState(null, "", `#${id}`)
    }, [])

    return { active, jump }
}

export default function LegalLayout({ doc, current }) {
    const ids = useMemo(() => doc.sections.map((x) => x.id), [doc])
    const { active, jump } = useActiveSection(ids)
    const minutes = useMemo(() => readingMinutes(doc), [doc])

    const toc = (
        <ol className={s.tocList}>
            {doc.sections.map((sec, i) => (
                <li key={sec.id}>
                    <a
                        href={`#${sec.id}`}
                        onClick={(e) => jump(e, sec.id)}
                        aria-current={active === sec.id ? "true" : undefined}
                        className={s.tocLink}
                    >
                        <span className={s.tocNum}>{pad(i)}</span>
                        {sec.title}
                    </a>
                </li>
            ))}
        </ol>
    )

    return (
        <>
            <Head>
                <title>{`${doc.title} | Keyzoo`}</title>
                <meta name="description" content={doc.summary} />
            </Head>

            <div className={s.progress} aria-hidden="true" />

            <div className={s.page}>
                <div className={s.wrap}>
                    <header className={s.hero}>
                        <nav className={s.tabs} aria-label="Legal documents">
                            {TABS.map((t) => (
                                <Link
                                    key={t.key}
                                    href={t.href}
                                    className={s.tab}
                                    aria-current={t.key === current ? "page" : undefined}
                                >
                                    {t.label}
                                </Link>
                            ))}
                        </nav>

                        <h1 className={s.title}>{doc.title}</h1>
                        <p className={s.summary}>{doc.summary}</p>

                        <div className={s.meta}>
                            <span>Last updated {doc.updated}</span>
                            <span aria-hidden="true">·</span>
                            <span>{minutes} min read</span>
                            <button type="button" className={s.printBtn} onClick={() => window.print()}>
                                Print or save as PDF
                            </button>
                        </div>
                    </header>

                    <section className={s.glance} aria-label="At a glance">
                        {doc.highlights.map((h) => (
                            <div key={h.t} className={s.card}>
                                <h2 className={s.cardTitle}>{h.t}</h2>
                                <p className={s.cardText}>{h.d}</p>
                            </div>
                        ))}
                    </section>

                    {doc.notice && (
                        <div className={s.notice} role="note">
                            <strong>{doc.notice.title}</strong>
                            <p>{doc.notice.text}</p>
                        </div>
                    )}

                    <details className={s.mobileToc}>
                        <summary>On this page</summary>
                        {toc}
                    </details>

                    <div className={s.grid}>
                        <aside className={s.toc} aria-label="Table of contents">
                            <p className={s.tocTitle}>On this page</p>
                            {toc}
                        </aside>

                        <article className={s.article}>
                            {doc.sections.map((sec, i) => (
                                <section key={sec.id} id={sec.id} className={s.section}>
                                    <h2 className={s.h2}>
                                        <span className={s.secNum}>{pad(i)}</span>
                                        {sec.title}
                                        <a href={`#${sec.id}`} className={s.anchor} aria-label={`Link to ${sec.title}`}>
                                            #
                                        </a>
                                    </h2>

                                    {sec.defs && (
                                        <dl className={s.defs}>
                                            {sec.defs.map(([term, text]) => (
                                                <div key={term} className={s.def}>
                                                    <dt>{term}</dt>
                                                    <dd>{text}</dd>
                                                </div>
                                            ))}
                                        </dl>
                                    )}

                                    {sec.clauses && (
                                        <ol className={s.clauses}>
                                            {sec.clauses.map((raw, j) => {
                                                const c = asClause(raw)
                                                return (
                                                    <li key={j} className={s.clause}>
                                                        <span className={s.num}>
                                                            {i + 1}.{j + 1}
                                                        </span>
                                                        <div>
                                                            <p>{c.text}</p>
                                                            {c.items && (
                                                                <ul className={s.sub}>
                                                                    {c.items.map((it) => (
                                                                        <li key={it}>{it}</li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                        </div>
                                                    </li>
                                                )
                                            })}
                                        </ol>
                                    )}
                                </section>
                            ))}

                            <aside className={s.contact}>
                                <div>
                                    <h2 className={s.contactTitle}>Questions about this document?</h2>
                                    <p>Our team is happy to explain anything in plain language.</p>
                                </div>
                                <Link href="/contact-us" className={s.contactBtn}>
                                    Contact support
                                </Link>
                            </aside>
                        </article>
                    </div>
                </div>
            </div>
        </>
    )
}