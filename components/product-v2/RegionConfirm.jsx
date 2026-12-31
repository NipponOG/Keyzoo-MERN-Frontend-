import { useEffect, useRef } from "react";
import { BTN_GHOST, BTN_PRIMARY } from "./ui";

export default function RegionConfirm({ open, region, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} onCancel={onCancel} aria-labelledby="region-confirm-title" className="m-auto w-[min(92vw,420px)] rounded-xl border border-white/[0.08] bg-[#22202A] p-6 text-white backdrop:bg-black/70">
      <h2 id="region-confirm-title" className="text-lg font-semibold">Check your region</h2>
      <p className="mt-2 text-sm leading-6 text-[#A5A1AE]">
        This key only activates in <strong className="capitalize text-white">{region}</strong>. Continue only if your account is registered there.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={`${BTN_GHOST} px-4 py-2.5 text-sm`}>Go back</button>
        <button type="button" onClick={onConfirm} className={`${BTN_PRIMARY} px-4 py-2.5 text-sm`}>My account is in this region</button>
      </div>
    </dialog>
  );
}
