import { useState } from "react";
import Image from "next/image";
import { BadgeCheck, ShoppingCart, Star } from "lucide-react";
import { formatPrice } from "@/components/product/shared";
import { BTN_GHOST, BTN_PRIMARY, FOCUS } from "./ui";

export default function SellerOffers({ offers, selectedId, bestId, symbol, onSelect, onAdd }) {
  const [sort, setSort] = useState("price");
  const [showAll, setShowAll] = useState(false);
  const multiple = offers.length > 1;
  const canSortByRating = offers.some((o) => o.rating !== null);
  const sorted = [...offers].sort(
    (a, b) => Number(b.available) - Number(a.available) || (sort === "rating" ? (b.rating ?? -1) - (a.rating ?? -1) : a.sale - b.sale)
  );

  const visible = showAll ? sorted : sorted.slice(0, 5);

  return (
    <section id="offers" aria-labelledby="offers-title" className="scroll-mt-28">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="offers-title" className="text-xl font-semibold">{multiple ? `${offers.length} seller offers` : "Available offer"}</h2>
        {multiple && (
          <label className="flex items-center gap-2 text-sm text-[#A5A1AE]">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={`rounded-lg border border-white/[0.14] bg-[#1A1820] px-2 py-1.5 text-white ${FOCUS}`}>
              <option value="price">Best price</option>
              {canSortByRating && <option value="rating">Seller rating</option>}
            </select>
          </label>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#1A1820]">
        <div className="flex justify-between bg-[#22202A] px-4 py-3 text-sm text-[#A5A1AE] sm:px-5" aria-hidden="true">
          <span>Offers</span><span>Price</span>
        </div>
        <ul className="divide-y divide-white/[0.08]">
          {visible.map((o) => {
            const selected = o.id === selectedId;
            const stats = [
              o.positive !== null && `${o.positive}% positive`,
              o.orders !== null && `${o.orders.toLocaleString("en-GB")} orders`,
            ].filter(Boolean);
            return (
              <li key={o.id} className={`flex items-center gap-3 px-4 py-4 sm:px-5 ${selected && multiple ? "bg-[#814DE5]/10" : ""}`}>
                {multiple && (
                  <input type="radio" name="offer" checked={selected} disabled={!o.available} onChange={() => onSelect(o)} aria-label={`Select offer from ${o.name}`} className={`h-4 w-4 shrink-0 accent-[#814DE5] ${FOCUS}`} />
                )}
                <div className="relative hidden h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#2F2C39] font-semibold sm:grid" aria-hidden="true">
                  {o.logo ? <Image src={o.logo} alt="" fill sizes="44px" className="object-cover" /> : o.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                    <span className="min-w-0 break-words">{o.name}</span>
                    {o.verified && <BadgeCheck className="h-4 w-4 text-[#A983F5]" aria-label="Verified seller" />}
                    {multiple && o.id === bestId && <span className="rounded bg-amber-400 px-1.5 py-0.5 text-xs font-semibold text-black">Best price</span>}
                  </p>
                  {(o.rating !== null || stats.length > 0) && (
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-[#A5A1AE]">
                      {o.rating !== null && (
                        <span className="flex items-center gap-1">
                          Seller rating <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                          {o.rating}{o.reviewCount !== null && ` (${o.reviewCount.toLocaleString("en-GB")} reviews)`}
                        </span>
                      )}
                      {stats.map((s) => <span key={s}>{s}</span>)}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="whitespace-nowrap text-lg font-semibold tabular-nums">{symbol} {formatPrice(o.sale)}</p>
                  {o.discount > 0 && (
                    <p className="text-xs text-[#777380]"><s>{symbol} {formatPrice(o.price)}</s> <span className="text-emerald-300">{o.discount}% off</span></p>
                  )}
                </div>
                <button type="button" disabled={!o.available} onClick={() => onAdd(o)} aria-label={`Add ${o.name} offer to cart`} className={`${BTN_PRIMARY} grid h-11 w-11 shrink-0 place-items-center`}>
                  <ShoppingCart className="h-5 w-5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {sorted.length > 5 && (
        <button type="button" onClick={() => setShowAll((v) => !v)} className={`${BTN_GHOST} mx-auto mt-3 block px-4 py-2 text-sm`}>
          {showAll ? "Show fewer" : `Show all ${sorted.length} offers`}
        </button>
      )}
    </section>
  );
}
