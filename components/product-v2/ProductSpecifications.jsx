import { OtherDetails } from "@/components/product/ProductDetails";
import LanguageInformation from "./LanguageInformation";

export default function ProductSpecifications({ product, facts, languages }) {
  const rows = [
    ["Release date", facts.releaseDate],
    ["Publisher", facts.publisher],
    ["Developer", facts.developer],
    ["Platform", product.platform],
    ["Product type", product.item_type],
    ["Genre", facts.genres.join(", ")],
    ["Edition", product.var_title],
    ["Operating system", facts.os],
    ["Age rating", facts.ageRating],
  ].filter(([, v]) => v);
  const hasLanguages = Object.values(languages).some((l) => l.length);

  // nothing recognised: keep your existing block
  if (!rows.length && !hasLanguages) return <OtherDetails product={product} />;

  return (
    <section id="specifications" aria-labelledby="specifications-title" className="scroll-mt-28">
      <h2 id="specifications-title" className="mb-4 text-xl font-semibold">Other details</h2>
      <div className="space-y-6 rounded-xl border border-white/[0.08] bg-[#1A1A1A] p-5">
        {rows.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 xl:grid-cols-4">
            {rows.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1 break-words text-sm text-[#A5A1AE]">{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {hasLanguages && <LanguageInformation languages={languages} />}
      </div>
    </section>
  );
}
