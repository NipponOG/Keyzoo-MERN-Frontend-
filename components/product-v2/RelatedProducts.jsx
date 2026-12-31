import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatPrice } from "@/components/product/shared";
import { priceOf } from "@/lib/productData";
import { BTN_GHOST, FOCUS, Section } from "./ui";

export default function RelatedProducts({ products, symbol }) {
  const track = useRef(null);
  if (!products?.length) return null;

  const scroll = (dir) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current.scrollBy({ left: dir * track.current.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <Section
      id="related"
      title="Related products"
      action={
        <div className="flex gap-2">
          <button type="button" aria-label="Scroll left" onClick={() => scroll(-1)} className={`${BTN_GHOST} p-2`}><ChevronLeft className="h-4 w-4" /></button>
          <button type="button" aria-label="Scroll right" onClick={() => scroll(1)} className={`${BTN_GHOST} p-2`}><ChevronRight className="h-4 w-4" /></button>
        </div>
      }
    >
      <ul ref={track} className="flex snap-x gap-4 overflow-x-auto pb-2">
        {products.map((p) => {
          const { price, sale, discount } = priceOf(p);
          return (
            <li key={p.slug} className="w-40 shrink-0 snap-start sm:w-48">
              <Link href={`/product/${p.slug}`} className={`group block rounded-xl ${FOCUS}`}>
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/[0.08] bg-[#1A1820]">
                  <Image src={p.image || "/keyzoo-fallback.png"} alt="" fill sizes="192px" className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                  {discount > 0 && <span className="absolute left-2 top-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-emerald-300">{discount}% off</span>}
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium">{p.title}</p>
                <p className="text-xs capitalize text-[#777380]">{[p.platform, p.region].filter(Boolean).join(", ")}</p>
                <p className="mt-1 font-semibold tabular-nums">
                  {symbol} {formatPrice(sale)} {discount > 0 && <s className="text-xs font-normal text-[#777380]">{symbol} {formatPrice(price)}</s>}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
