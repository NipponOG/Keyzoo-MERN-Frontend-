import { Globe, MapPin, Monitor, Star, Gamepad2 } from "lucide-react";
import WishlistButton from "@/components/product/WishlistButton";
import ProductBadges from "./ProductBadges";

export function Stars({ value, className = "h-4 w-4" }) {
  const row = (fill) => [0, 1, 2, 3, 4].map((i) => <Star key={i} className={`shrink-0 ${className} ${fill}`} />);
  return (
    <span className="relative inline-flex" aria-hidden="true">
      <span className="flex">{row("text-white/20")}</span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${Math.min(Math.max(value, 0), 5) * 20}%` }}>
        {row("fill-amber-400 text-amber-400")}
      </span>
    </span>
  );
}

function Fact({ icon: Icon, label, value, href, link }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-[#1A1820] sm:h-14 sm:w-14">
        <Icon className="h-6 w-6 text-[#A983F5]" aria-hidden="true" />
      </span>
      <span className="min-w-0 text-sm">
        <span className="text-[#777380]">{label} </span>
        <span className="font-semibold capitalize">{value}</span>
        {link && <a href={href} className="mt-1 block text-xs font-semibold text-[#A983F5] hover:underline">{link}</a>}
      </span>
    </li>
  );
}

const getFactItems = (product, restricted) =>
  [
    product.region && { label: "Can be activated in", value: product.region, icon: MapPin, href: "#activation", link: restricted ? "Check restrictions" : null },
    product.region && { label: "Region:", value: product.region, icon: Globe },
    product.platform && { label: "Platform:", value: product.platform, icon: Gamepad2, href: "#activation", link: "Activation guide" },
    product.workPlatform && { label: "Works on:", value: product.workPlatform, icon: Monitor, href: "#system-requirements" },
  ].filter(Boolean);

export function MobileFacts({ product, restricted }) {
  return (
    <ul className="grid gap-4 border-t border-white/[0.08] pt-4 sm:hidden">
      {getFactItems(product, restricted).map((f) => <Fact key={f.label} {...f} />)}
    </ul>
  );
}

export default function ProductHeader({ product, rating, restricted, available }) {
  const facts = getFactItems(product, restricted);

  return (
    <header className="min-w-0 flex-1">
      <div className="flex items-start gap-3">
        <h1 className="min-w-0 flex-1 break-words text-lg font-semibold leading-snug sm:text-xl">{product.title}</h1>
        <WishlistButton product={product} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <ProductBadges product={product} restricted={restricted} />
        <span className={`flex items-center gap-2 ${available ? "text-emerald-400" : "text-red-400"}`}>
          <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
          {available ? "In stock" : "Out of stock"}
        </span>
        {rating && (
          <a href="#reviews" className="flex items-center gap-2 text-[#A5A1AE] hover:text-white">
            <Stars value={rating.average} />
            {rating.average.toFixed(1)} out of 5{rating.count ? ` (${rating.count})` : ""}
          </a>
        )}
      </div>

      {facts.length > 0 && (
        // below the cover on phones it would be too narrow, so the page renders it full width there
        <ul className="mt-5 hidden gap-x-2 gap-y-5 border-t border-white/[0.08] pt-5 sm:grid sm:grid-cols-2">
          {facts.map((f) => <Fact key={f.label} {...f} />)}
        </ul>
      )}
    </header>
  );
}
