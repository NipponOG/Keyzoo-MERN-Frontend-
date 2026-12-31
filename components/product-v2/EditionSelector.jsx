import { formatPrice } from "@/components/product/shared";
import { priceOf } from "@/lib/productData";
import { FOCUS } from "./ui";

const RANK = [/standard/i, /deluxe/i, /ultimate/i];
const rank = (title) => { const i = RANK.findIndex((r) => r.test(title)); return i < 0 ? RANK.length : i; };

export default function EditionSelector({ editions, current, symbol, onSelect, onPrefetch }) {
  if (!current || !editions.length) return null;
  const sorted = [...editions].sort((a, b) => rank(a.var_title) - rank(b.var_title));

  return (
    <div role="group" aria-label="Edition" className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
      {sorted.map((e) => {
        const active = e.var_title === current;
        return (
          <button
            key={e.slug}
            type="button"
            aria-pressed={active}
            onClick={() => !active && onSelect(e.slug)}
            onMouseEnter={() => !active && onPrefetch(e.slug)}
            className={`overflow-hidden rounded-lg border bg-[#1A1820] text-left transition-colors motion-reduce:transition-none ${FOCUS} ${active ? "border-[#814DE5] ring-1 ring-[#814DE5]" : "border-white/[0.08] hover:border-white/25"}`}
          >
            <span className="flex items-center justify-between gap-2 bg-[#22202A] px-3 py-3 text-sm font-medium">
              <span className="min-w-0">{e.var_title}</span>
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${active ? "border-[#814DE5]" : "border-white/25"}`} aria-hidden="true">
                {active && <span className="h-2.5 w-2.5 rounded-full bg-[#814DE5]" />}
              </span>
            </span>
            <span className="block px-3 py-3 text-xs text-[#A5A1AE]">
              {e.available ? `${symbol} ${formatPrice(priceOf(e).sale)}` : "Out of stock"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
