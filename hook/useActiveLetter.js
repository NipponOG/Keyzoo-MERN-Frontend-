// hooks/useActiveLetter.js
import { useCallback, useEffect, useRef, useState } from "react"

export function useActiveLetter(letters) {
    const [active, setActive] = useState(letters[0])
    const lockUntil = useRef(0)
    const key = letters.join("")

    // One observer, only for sections that are currently rendered.
    useEffect(() => {
        if (!letters.length) return
        const io = new IntersectionObserver(
            (entries) => {
                if (performance.now() < lockUntil.current) return // ignore while a click-scroll is animating
                for (const e of entries) if (e.isIntersecting) setActive(e.target.dataset.letter)
            },
            { rootMargin: "-30% 0px -60% 0px" }
        )
        letters.forEach((l) => {
            const el = document.getElementById(`section-${l}`)
            if (el) io.observe(el)
        })
        return () => io.disconnect()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key])

    const select = useCallback((letter) => {
        const el = document.getElementById(`section-${letter}`)
        if (!el) return
        lockUntil.current = performance.now() + 800
        setActive(letter)
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
    }, [])

    // If a search removes the active letter, fall back to the first visible one.
    const current = letters.includes(active) ? active : letters[0]
    return { active: current, select }
}