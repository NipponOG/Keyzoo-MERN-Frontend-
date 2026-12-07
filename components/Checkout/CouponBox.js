// components/Checkout/CouponBox.js
import { useState } from "react"

export default function CouponBox({ appliedCode, notice, disabled, onApply, onRemove }) {
    const [code, setCode] = useState("")
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")

    const submit = async () => {
        const c = code.trim().toUpperCase()
        if (!c || busy) return
        setBusy(true)
        setError("")
        try {
            await onApply(c)
            setCode("")
        } catch (e) {
            setError(e?.message || "Unable to apply coupon.")
        } finally {
            setBusy(false)
        }
    }

    if (appliedCode) {
        return (
            <div className="flex items-center justify-between rounded-lg border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-300">
                <span>
                    Coupon <b>{appliedCode}</b> applied
                </span>
                <button type="button" onClick={onRemove} disabled={disabled} className="text-xs underline disabled:opacity-50">
                    Remove
                </button>
            </div>
        )
    }

    return (
        <div>
            <div className="flex gap-2">
                <input
                    type="text"
                    value={code}
                    onChange={(e) => {
                        setCode(e.target.value.toUpperCase())
                        setError("")
                    }}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit())}
                    placeholder="Coupon code"
                    aria-label="Coupon code"
                    autoComplete="off"
                    disabled={busy || disabled}
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#111] px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500 disabled:opacity-50"
                />
                <button
                    type="button"
                    onClick={submit}
                    disabled={busy || disabled || !code.trim()}
                    className="rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {busy ? "Applying…" : "Apply"}
                </button>
            </div>
            {error && <p role="alert" className="mt-2 text-xs text-red-400">{error}</p>}
            {notice && !error && <p className="mt-2 text-xs text-amber-300">{notice}</p>}
        </div>
    )
}