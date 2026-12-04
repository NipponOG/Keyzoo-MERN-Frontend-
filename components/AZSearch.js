// components/AZSearch.js
import { memo, useEffect, useRef } from "react"

function AZSearch({ value, onChange, placeholder, label }) {
    const ref = useRef(null)

    // Press "/" anywhere to search.
    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== "/" || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return
            e.preventDefault()
            ref.current?.focus()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    return (
        <div className="relative w-full max-w-md">
            <input
                ref={ref}
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={label}
                className="w-full rounded-lg border border-white/10 bg-[#151515] px-4 py-2.5 pr-16 text-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-1 focus:ring-blue-400/60 [&::-webkit-search-cancel-button]:hidden"
            />
            {value ? (
                <button
                    type="button"
                    onClick={() => {
                        onChange("")
                        ref.current?.focus()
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
    )
}

export default memo(AZSearch)