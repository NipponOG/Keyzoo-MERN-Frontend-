// components/Checkout/StepCard.js
export default function StepCard({ step, title, children }) {
    return (
        <section className="rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-300">
                    {step}
                </span>
                <h2 className="text-lg font-semibold text-white">{title}</h2>
            </div>
            {children}
        </section>
    )
}