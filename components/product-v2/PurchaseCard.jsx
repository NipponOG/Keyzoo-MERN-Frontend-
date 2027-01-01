import { forwardRef } from "react";
import { BadgeCheck, Headphones, ShoppingBag, ShoppingCart, Zap } from "lucide-react";
import { formatPrice } from "@/components/product/shared";
import { BTN_GHOST, BTN_PRIMARY } from "./ui";

const TRUST = [
  [Zap, "Instant delivery", "Your product code is delivered instantly"],
  [Headphones, "24/7 support", "Help from our support team at any time"],
  [BadgeCheck, "Verified seller", "Sellers are verified"],
];

const PurchaseCard = forwardRef(function PurchaseCard(
  { offer, symbol, plusPrice, stockStatus, available, buying, busy, onAdd, onBuy },
  ref
) {
  const member = Number(plusPrice);
  const saving = member > 0 && member < offer.sale ? offer.sale - member : 0;

  return (
    <div ref={ref} aria-busy={busy} className={`space-y-4 ${busy ? "animate-pulse motion-reduce:animate-none" : ""}`}>
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#1A1A1A]">
        {plusPrice && (
          <div className="bg-gradient-to-b from-[#31214F] to-[#241B38] p-4">
            <p className="text-xs text-[#D6C5FA]">
              {saving ? <>Save <span className="font-semibold text-emerald-300">{symbol} {formatPrice(saving)}</span> with Keyzoo</> : "Buy with Keyzoo"}
            </p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">
              {Number.isFinite(member) ? `${symbol} ${formatPrice(member)}` : plusPrice}
            </p>
          </div>
        )}

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <p className={`font-semibold tabular-nums ${plusPrice ? "text-xl" : "text-3xl"}`}>{symbol} {formatPrice(offer.sale)}</p>
            <p className="text-xs text-[#777380]">Featured offer</p>
          </div>
          {offer.discount > 0 && (
            <p className="mt-1 flex items-center gap-2 text-sm">
              <s className="text-[#777380]"><span className="sr-only">Original price </span>{symbol} {formatPrice(offer.price)}</s>
              <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-xs font-semibold text-emerald-300">{offer.discount}% off</span>
            </p>
          )}
          <p className="mt-2 text-xs text-[#A5A1AE]">
            Sold by {offer.name}{stockStatus && <span className="capitalize">, {stockStatus}</span>}
          </p>

          <div className="mt-3 flex gap-2">
            <button type="button" onClick={onAdd} disabled={!available || busy} aria-label="Add to cart" className={`${BTN_GHOST} grid w-12 shrink-0 place-items-center`}>
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={onBuy} disabled={!available || buying || busy} className={`${BTN_PRIMARY} flex flex-1 items-center justify-center gap-2 py-3`}>
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {!available ? "Out of stock" : buying ? "Processing…" : "Buy now"}
            </button>
          </div>
        </div>
        <p className="border-t border-white/[0.08] px-4 py-3 text-right text-xs text-[#777380]">Price not final</p>
      </div>

      <ul className="grid grid-cols-3 divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-[#1A1A1A]">
        {TRUST.map(([Icon, label, hint]) => (
          <li key={label} title={hint} className="flex flex-col items-center gap-2 px-2 py-3 text-center text-xs">
            <Icon className="h-5 w-5 text-[#A983F5]" aria-hidden="true" />{label}
          </li>
        ))}
      </ul>
    </div>
  );
});

export default PurchaseCard;

export function StickyBuyBar({ show, title, offer, symbol, available, onAdd, onBuy, buying }) {
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#1A1A1A] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] ${show ? "" : "lg:hidden"}`}>
      <div className="mx-auto flex max-w-[1360px] items-center gap-3">
        <p className="hidden min-w-0 flex-1 truncate font-medium lg:block">{title}</p>
        <div className="min-w-0">
          <p className="font-semibold tabular-nums">{symbol} {formatPrice(offer.sale)}</p>
          {offer.discount > 0 && <s className="block text-xs text-[#777380]">{symbol} {formatPrice(offer.price)}</s>}
        </div>
        <button type="button" onClick={onAdd} disabled={!available} aria-label="Add to cart" className={`${BTN_GHOST} ml-auto p-3`}>
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={onBuy} disabled={!available || buying} className={`${BTN_PRIMARY} flex-1 py-3 lg:flex-none lg:px-10`}>
          {!available ? "Sold out" : buying ? "Processing…" : "Buy now"}
        </button>
      </div>
    </div>
  );
}
