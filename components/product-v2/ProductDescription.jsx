import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { ProductDescription as RichDescription } from "@/components/product/ProductDetails";
import { pick, toList } from "@/lib/productData";
import { BTN_GHOST } from "./ui";

const LIMIT = 260;

function Bullets({ title, items }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="mb-3 font-semibold">{title}</h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((t) => (
          <li key={t} className="flex gap-2 text-sm leading-6 text-[#A5A1AE]">
            <Check className="mt-1 h-4 w-4 shrink-0 text-[#A983F5]" aria-hidden="true" />{t}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Reuses your existing description renderer, so rich text stays as it is today
export default function ProductDescription({ product }) {
  const body = useRef(null);
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState(false);
  const features = toList(Array.isArray(product.keyFeatures ?? product.key_features) ? pick(product, "keyFeatures", "key_features") : null);
  const highlights = toList(Array.isArray(product.highlights) ? product.highlights : null);

  useEffect(() => {
    const el = body.current;
    if (!el) return;
    const measure = () => setLong(el.scrollHeight > LIMIT + 40);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!product.description && !features.length && !highlights.length) return null;

  return (
    <section id="product-description" aria-labelledby="description-title" className="scroll-mt-28">
      <h2 id="description-title" className="mb-4 text-xl font-semibold">Product description</h2>
      <div className="space-y-8 rounded-xl border border-white/[0.08] bg-[#1A1820] p-5">
        <div>
          <h3 className="text-lg font-semibold">{product.title}</h3>
          {toList(product.genres ?? product.genre).length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Genres">
              {toList(product.genres ?? product.genre).map((g) => <li key={g} className="rounded-full bg-[#2F2C39] px-3 py-1 text-sm">{g}</li>)}
            </ul>
          )}
        </div>
        {product.description && (
          <div>
            <div id="description-body" ref={body} className="relative max-w-[90ch] overflow-hidden leading-7 text-[#A5A1AE]" style={{ maxHeight: long && !open ? LIMIT : undefined }}>
              <RichDescription product={product} />
              {long && !open && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1A1820] to-transparent" />}
            </div>
            {long && (
              <button type="button" aria-expanded={open} aria-controls="description-body" onClick={() => setOpen((o) => !o)} className={`${BTN_GHOST} mt-3 px-4 py-2 text-sm`}>
                {open ? "Read less" : "Read more"}
              </button>
            )}
          </div>
        )}
        <Bullets title="Key features" items={features} />
        <Bullets title="Gameplay highlights" items={highlights} />
      </div>
    </section>
  );
}
