// components/Checkout/OrderSummary.js
import { useCallback, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import { LuLock, LuMail } from "react-icons/lu"
import { useAuth } from "@/context/AuthContext"
import { apiFetch } from "@/lib/api"
import { calcServiceFee } from "@/lib/fees"
import { policy } from "@/data/legal/policyConfig"
import useCurrency from "@/hook/useCurrency"
import { useCheckoutPayment } from "@/hook/useCheckoutPayment"
import CartLine from "./CartLine"
import CouponBox from "./CouponBox"

export default function OrderSummary({ cartItems, option, onRemove, onIncrease, onDecrease }) {
    const router = useRouter()
    const { jwt, user } = useAuth()
    const { symbol, code } = useCurrency()
    // Charge the currency the buyer is SHOWN. The old code always sent "INR" while displaying other symbols.
    const currency = code || "INR"

    const { pay, loading, error, setError } = useCheckoutPayment({ option, jwt, user })
    const [applied, setApplied] = useState(null)
    const [agreed, setAgreed] = useState(false)
    const [consentError, setConsentError] = useState(false)
    const consentRef = useRef(null)

    const fmt = (minor) => `${symbol} ${(minor / 100).toFixed(2)}`

    // Money is handled in integer minor units, so 0.1 + 0.2 style float errors can never show up.
    const subtotalMinor = useMemo(
        () => cartItems.reduce((t, i) => t + Math.round(Number(i.price || 0) * 100) * Number(i.quantity || 0), 0),
        [cartItems]
    )

    // A coupon is valid only for the exact subtotal it was applied to. If the cart changes (here, in another
    // tab, or while the request was in flight) it drops out automatically instead of showing a wrong discount.
    const coupon = applied && applied.subtotalMinor === subtotalMinor ? applied : null
    const afterDiscountMinor = coupon ? Math.max(0, coupon.totalMinor) : subtotalMinor
    const discountMinor = subtotalMinor - afterDiscountMinor
    const { feeMinor, totalMinor } = useMemo(
        () => calcServiceFee({ amountMinor: afterDiscountMinor, method: option.feeMethod, currency }),
        [afterDiscountMinor, option.feeMethod, currency]
    )

    const items = useMemo(
        () => cartItems.map((i) => ({ id: i.id, type: i.type || "product", quantity: Number(i.quantity || 1) })),
        [cartItems]
    )

    const applyCoupon = useCallback(
        async (codeText) => {
            if (!jwt) throw new Error("Please log in to apply a coupon.")
            if (subtotalMinor <= 0) throw new Error("Your cart total must be greater than zero.")
            const requested = subtotalMinor
            const data = await apiFetch("/coupons/apply", {
                method: "POST",
                headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
                body: JSON.stringify({ code: codeText, subtotal: requested / 100 }),
            })
            if (!data?.success || !data?.pricing) throw new Error(data?.message || "Unable to apply coupon.")
            setApplied({
                code: data.coupon?.code ?? codeText,
                subtotalMinor: requested,
                totalMinor: Math.round(Number(data.pricing.total || 0) * 100),
            })
        },
        [jwt, subtotalMinor]
    )

    const handlePay = () => {
        if (loading) return
        setError("")
        if (!jwt) return router.push(`/sign-in?redirect=${encodeURIComponent(router.asPath)}`)
        if (!items.length) return setError("Your cart is empty.")
        if (!agreed) {
            setConsentError(true)
            consentRef.current?.focus()
            return
        }
        pay({ items, currency, couponCode: coupon?.code, expectedTotalMinor: totalMinor })
    }

    const empty = cartItems.length === 0

    return (
        <aside className="space-y-5 rounded-2xl border border-white/10 bg-[#161616] p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-white">Order summary</h2>

            {empty ? (
                <p className="py-8 text-center text-sm text-gray-500">Your cart is empty.</p>
            ) : (
                <ul className="space-y-4">
                    {cartItems.map((item) => (
                        <CartLine
                            key={`${item.type || "product"}-${item.id}`}
                            item={item}
                            symbol={symbol}
                            disabled={loading}
                            onRemove={onRemove}
                            onIncrease={onIncrease}
                            onDecrease={onDecrease}
                        />
                    ))}
                </ul>
            )}

            <div className="space-y-4 border-t border-white/10 pt-4 text-sm">
                <CouponBox
                    appliedCode={coupon?.code}
                    notice={applied && !coupon ? "Your cart changed, so please apply the coupon again." : ""}
                    disabled={loading || empty}
                    onApply={applyCoupon}
                    onRemove={() => setApplied(null)}
                />

                <dl className="space-y-2 text-gray-300">
                    <div className="flex justify-between">
                        <dt>Subtotal</dt>
                        <dd>{fmt(subtotalMinor)}</dd>
                    </div>
                    {discountMinor > 0 && (
                        <div className="flex justify-between text-green-400">
                            <dt>Discount</dt>
                            <dd>-{fmt(discountMinor)}</dd>
                        </div>
                    )}
                    {feeMinor > 0 && (
                        <div className="flex justify-between">
                            <dt>{policy.fees.label}</dt>
                            <dd>{fmt(feeMinor)}</dd>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-semibold text-white">
                        <dt>Total</dt>
                        <dd>{fmt(totalMinor)}</dd>
                    </div>
                </dl>
            </div>

            <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-gray-400">
                <input
                    ref={consentRef}
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => {
                        setAgreed(e.target.checked)
                        setConsentError(false)
                    }}
                    aria-invalid={consentError}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-blue-500"
                />
                <span>
                    I agree to the{" "}
                    <Link href="/terms-and-conditions" target="_blank" className="text-blue-300 underline">Terms and Conditions</Link>,{" "}
                    <Link href="/privacy-policy" target="_blank" className="text-blue-300 underline">Privacy Policy</Link> and{" "}
                    <Link href="/refund-policy" target="_blank" className="text-blue-300 underline">Refund Policy</Link>. I want my digital
                    content delivered immediately and understand that revealing my key ends my right to cancel.
                </span>
            </label>
            {consentError && (
                <p role="alert" className="-mt-3 text-xs text-red-400">Please confirm the box above to continue.</p>
            )}

            {error && (
                <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
            )}

            <button
                type="button"
                onClick={handlePay}
                disabled={loading || empty}
                className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-gray-600"
            >
                {loading ? "Processing…" : `Pay ${fmt(totalMinor)}`}
            </button>

            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-500">
                <li className="flex items-center gap-1.5"><LuLock /> Secure payment</li>
                <li className="flex items-center gap-1.5"><LuMail /> Instant email delivery</li>
            </ul>
        </aside>
    )
}