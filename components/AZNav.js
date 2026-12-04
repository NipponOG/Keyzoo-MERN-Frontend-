// components/AZNav.js
import { memo, useEffect, useRef } from "react"

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")

function AZNav({ active, available, onSelect }) {
  const rail = useRef(null)
  const letters = available.has("#") ? ["#", ...ALPHA] : ALPHA

  // Keep the active letter centered when the rail scrolls sideways (mobile).
  useEffect(() => {
    const r = rail.current
    const btn = r?.querySelector(`[data-l="${active}"]`)
    if (!r || !btn) return
    r.scrollTo({ left: btn.offsetLeft - r.clientWidth / 2 + btn.offsetWidth / 2 })
  }, [active])

  return (
    // top-[120px] = height of your site header. Adjust it together with scroll-mt in AZDirectory.
    <nav aria-label="Jump to letter" className="sticky top-[120px] z-30 mb-10">
      <div
        ref={rail}
        className="relative flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-[#151515] p-2 motion-safe:scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:justify-between"
      >
        {letters.map((l) => {
          const enabled = available.has(l)
          const isActive = enabled && active === l
          return (
            <button
              key={l}
              type="button"
              data-l={l}
              disabled={!enabled}
              aria-current={isActive ? "true" : undefined}
              onClick={() => onSelect(l)}
              className={[
                "h-9 min-w-9 shrink-0 rounded-md px-1 text-base font-medium transition-colors",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400",
                isActive
                  ? "bg-blue-500/15 text-blue-300"
                  : enabled
                    ? "text-white/60 hover:bg-white/10 hover:text-white"
                    : "cursor-not-allowed text-white/15",
              ].join(" ")}
            >
              {l}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default memo(AZNav)