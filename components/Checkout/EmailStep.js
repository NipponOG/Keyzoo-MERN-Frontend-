// components/Checkout/EmailStep.js
// Auth gating now lives in the page (one redirect, no flash), so this is purely presentational.
import Link from "next/link"
import StepCard from "./StepCard"

export default function EmailStep({ email, editHref = "/account" }) {
    return (
        <StepCard step={1} title="Delivery email">
            <div className="flex items-center gap-3 rounded-xl bg-[#222] px-4 py-3">
                <p className="min-w-0 flex-1 truncate text-white" title={email}>
                    {email || <span className="text-gray-500">No email on this account</span>}
                </p>
                <Link href={editHref} className="shrink-0 text-sm text-[#8b8bff] hover:underline">
                    {email ? "Edit email" : "Add email"}
                </Link>
            </div>
            <p className="mt-3 text-xs text-gray-500">Your keys and receipt are sent to this address and shown on your order page.</p>
        </StepCard>
    )
}