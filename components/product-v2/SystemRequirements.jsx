import { useState } from "react";
import { SystemRequirements as LegacyRequirements, hasRequirements } from "@/components/product/ProductDetails";
import { getRequirements } from "@/lib/productData";
import { FOCUS, Section } from "./ui";

export default function SystemRequirements({ product }) {
  const req = getRequirements(product);
  const tiers = req ? ["minimum", "recommended"].filter((t) => Object.keys(req[t]).length) : [];
  const [tab, setTab] = useState(null);
  const active = tab ?? tiers[0];

  // Unrecognised data shape: keep showing it with your current component
  if (!req) {
    return hasRequirements(product) ? (
      <div id="system-requirements" className="scroll-mt-28 border-t border-white/[0.08] py-8"><LegacyRequirements product={product} /></div>
    ) : null;
  }

  const rows = req.labels.filter((l) => tiers.some((t) => req[t][l]));
  const both = tiers.length > 1;

  return (
    <Section
      id="system-requirements"
      title="System requirements"
      action={both && (
        // phones and tablets switch tiers; wide screens compare side by side
        <div role="group" aria-label="Requirement level" className="flex rounded-lg border border-white/[0.08] bg-[#1A1820] p-1 lg:hidden">
          {tiers.map((t) => (
            <button key={t} type="button" aria-pressed={active === t} onClick={() => setTab(t)} className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize ${FOCUS} ${active === t ? "bg-[#814DE5]" : "text-[#A5A1AE]"}`}>{t}</button>
          ))}
        </div>
      )}
    >
      <table className="w-full table-fixed text-left text-sm">
        <thead className={both ? "max-lg:sr-only" : "sr-only"}>
          <tr>
            <th scope="col" className="w-44 pb-3 font-medium text-[#777380]">Component</th>
            {tiers.map((t) => <th key={t} scope="col" className={`pb-3 font-semibold capitalize ${active !== t ? "max-lg:hidden" : ""}`}>{t}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => (
            <tr key={l} className="border-t border-white/[0.08] align-top">
              <th scope="row" className="w-32 py-3 pr-3 font-normal text-[#777380] sm:w-44">{l}</th>
              {tiers.map((t) => <td key={t} className={`break-words py-3 pr-4 leading-6 ${active !== t ? "max-lg:hidden" : ""}`}>{req[t][l] ?? <span className="text-[#777380]">Not listed</span>}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}
