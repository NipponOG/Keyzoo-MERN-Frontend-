import { AlertTriangle } from "lucide-react";
import { getGuide } from "@/lib/activationGuides";
import { pick } from "@/lib/productData";
import { Section } from "./ui";

export default function ActivationGuide({ product, restricted }) {
  const guide = getGuide(product.platform);
  const own = pick(product, "activationSteps", "activation_steps");
  const steps = Array.isArray(own) && own.length ? own : guide?.steps ?? [];
  if (!steps.length && !restricted && !product.notice) return null;

  return (
    <Section id="activation" title="How to activate">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
        {steps.length > 0 && (
          <div>
            {guide && <p className="mb-4 text-sm text-[#A5A1AE]">Launcher: <span className="text-white">{guide.launcher}</span></p>}
            <ol className="space-y-4">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-sm leading-7">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#814DE5]/60 text-xs font-semibold" aria-hidden="true">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        )}
        {(restricted || product.notice) && (
          <div role="note" className="h-fit space-y-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100">
            <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" aria-hidden="true" />Before you redeem</p>
            {restricted && <p>Activates only in <strong className="capitalize">{product.region}</strong>.</p>}
            {product.notice && <p>{product.notice}</p>}
          </div>
        )}
      </div>
    </Section>
  );
}
