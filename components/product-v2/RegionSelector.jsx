import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronDown } from "lucide-react";
import { formatPrice } from "@/components/product/shared";
import { priceOf } from "@/lib/productData";
import { FOCUS } from "./ui";

export default function RegionSelector({ current, options, variants, symbol, restricted, onSelect }) {
  const [showAll, setShowAll] = useState(false);
  if (!options.length) return null;
  const selected = options.find((o) => o.region.toLowerCase() === current?.toLowerCase());

  return (
    <div id="region-selector" className="scroll-mt-28 border-b border-white/[0.08] pb-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="region" className="font-medium">Region</label>
        <span className="relative w-full max-w-[300px] flex-1">
          <select
            id="region"
            value={selected?.region ?? ""}
            onChange={(e) => {
              const next = options.find((o) => o.region === e.target.value);
              if (next?.slug) onSelect(next.slug);
            }}
            className={`h-12 w-full appearance-none rounded-lg border border-white/[0.14] bg-[#1A1820] px-4 pr-10 text-sm capitalize ${FOCUS}`}
          >
            {!selected && <option value="">Choose a region</option>}
            {options.map((o) => <option key={o.region} value={o.region} disabled={o.disabled}>{o.region}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-4 h-4 w-4 text-[#A5A1AE]" aria-hidden="true" />
        </span>
        {variants.length > 1 && (
          <button type="button" aria-expanded={showAll} onClick={() => setShowAll((s) => !s)} className={`ml-auto rounded text-sm font-medium text-[#A983F5] hover:underline ${FOCUS}`}>
            {showAll ? "Hide variations" : "All variations"}
          </button>
        )}
      </div>

      {showAll && (
        <ul className="mt-3 divide-y divide-white/[0.08] rounded-lg border border-white/[0.08] bg-[#1A1820] text-sm">
          {variants.map((v) => (
            <li key={v.slug}>
              <Link href={`/product/${v.slug}`} scroll={false} className={`flex justify-between gap-4 px-4 py-3 hover:bg-white/5 ${FOCUS}`}>
                <span className="capitalize">{[v.var_title, v.region].filter(Boolean).join(", ")}</span>
                <span className="tabular-nums text-[#A5A1AE]">{v.available ? `${symbol} ${formatPrice(priceOf(v).sale)}` : "Out of stock"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {restricted && (
        <p className="mt-3 flex gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>This key is locked to <strong className="capitalize">{current}</strong>. It will not activate on accounts outside that region.</span>
        </p>
      )}
    </div>
  );
}
