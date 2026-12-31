import { useState } from "react";
import Link from "next/link";
import { Stars } from "./ProductHeader";
import { BTN_GHOST, SURFACE, Section } from "./ui";

const PER_PAGE = 4;

export default function ProductReviews({ data, writeHref }) {
  const [page, setPage] = useState(0);
  const pages = data ? Math.ceil(data.reviews.length / PER_PAGE) : 0;
  const write = writeHref && <Link href={writeHref} className={`${BTN_GHOST} px-4 py-2 text-sm`}>Write a review</Link>;

  return (
    <Section id="reviews" title="Customer reviews" action={write}>
      {!data ? (
        <p className="text-sm text-[#A5A1AE]">No reviews yet for this product.</p>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[200px_minmax(0,1fr)]">
          <div>
            <p className="text-4xl font-semibold tabular-nums">{data.average.toFixed(1)}</p>
            <Stars value={data.average} className="h-5 w-5" />
            <p className="mt-1 text-sm text-[#A5A1AE]">{data.count} {data.count === 1 ? "review" : "reviews"}</p>
            <ul className="mt-4 space-y-1.5">
              {data.distribution.filter((d) => d.count !== null).map((d) => (
                <li key={d.star} className="flex items-center gap-3 text-xs text-[#A5A1AE]">
                  <span className="w-10">{d.star} star</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full bg-amber-400" style={{ width: `${data.count ? (d.count / data.count) * 100 : 0}%` }} />
                  </span>
                  <span className="w-8 text-right tabular-nums">{d.count}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <ul className="grid gap-3 md:grid-cols-2">
              {data.reviews.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((r) => (
                <li key={r.id} className={`${SURFACE} p-4`}>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-medium">{r.name}</span>
                    {r.date && <span className="text-[#777380]">{r.date}</span>}
                  </div>
                  <p className="my-2 flex items-center gap-2"><Stars value={r.rating} /><span className="sr-only">{r.rating} out of 5</span></p>
                  {r.text && <p className="break-words text-sm leading-6 text-[#A5A1AE]">{r.text}</p>}
                </li>
              ))}
            </ul>
            {pages > 1 && (
              <nav aria-label="Review pages" className="mt-4 flex items-center justify-end gap-3 text-sm">
                <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className={`${BTN_GHOST} px-3 py-2`}>Previous</button>
                <span className="text-[#A5A1AE]">{page + 1} of {pages}</span>
                <button type="button" disabled={page === pages - 1} onClick={() => setPage(page + 1)} className={`${BTN_GHOST} px-3 py-2`}>Next</button>
              </nav>
            )}
          </div>
        </div>
      )}
    </Section>
  );
}
