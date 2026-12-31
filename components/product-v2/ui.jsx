export const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A983F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111015]";
export const SURFACE = "rounded-xl border border-white/[0.08] bg-[#1A1820]";
export const BTN_PRIMARY = `rounded-lg bg-[#814DE5] font-semibold text-white transition-colors hover:bg-[#7340D6] disabled:cursor-not-allowed disabled:bg-[#2F2C39] disabled:text-[#A5A1AE] motion-reduce:transition-none ${FOCUS}`;
export const BTN_GHOST = `rounded-lg border border-white/[0.14] font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none ${FOCUS}`;

export function Section({ id, title, action, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-white/[0.08] py-8 lg:py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="text-xl font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
