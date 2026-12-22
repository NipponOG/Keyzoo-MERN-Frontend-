// components/Checkout/OrderSummary.js
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/router"
import { LuLock, LuMail } from "react-icons/lu"
import { useAuth } from "@/context/AuthContext"
import { checkoutRequest } from "@/lib/checkoutApi"
import useCurrency from "@/hook/useCurrency"
import useCheckoutQuote from "@/hook/useCheckoutQuote"
import { useCheckoutPayment } from "@/hook/useCheckoutPayment"
import CartLine from "./CartLine"
import CouponBox from "./CouponBox"

export default function OrderSummary({ cartItems, option, currency, onRemove, onIncrease, onDecrease }) {
    const router = useRouter()
    const { jwt, user } = useAuth()
    const { symbol } = useCurrency()

    const [couponCode, setCouponCode] = useState(null)
    const [couponNotice, setCouponNotice] = useState("")
    const [agreed, setAgreed] = useState(false)
    const [consentError, setConsentError] = useState(false)
    const consentRef = useRef(null)

    const { quote, loading: quoting, error: quoteError, refresh } = useCheckoutQuote({
        jwt,
        cartItems,
        currency,
        couponCode,
        paymentMethod: option.id,
    })

    const { pay, loading, error, setError } = useCheckoutPayment({ option, jwt, user, onQuoteChanged: refresh })

    // The coupon stopped being valid for this cart (minimum no longer met, expired, ...): drop it and say why.
    useEffect(() => {
        if (couponCode && quoteError?.code === "COUPON_INVALID") {
            setCouponCode(null)
            setCouponNotice(quoteError.message)
        }
    }, [quoteError, couponCode])

    const fmt = (minor) => `${symbol} ${(minor / 100).toFixed(2)}`

    // Validate a coupon by asking the server to price the cart with it. Throws -> CouponBox shows the message.
    const applyCoupon = useCallback(
        async (codeText) => {
            if (!jwt) throw new Error("Please log in to apply a coupon.")
            await checkoutRequest("/checkout/quote", {
                jwt,
                body: {
                    items: cartItems.map((i) => ({ id: i.id, type: i.type || "product", quantity: Number(i.quantity || 1) })),
                    currency,
                    couponCode: codeText,
                    paymentMethod: option.id,
                },
            })
            setCouponNotice("")
            setCouponCode(codeText)
        },
        [jwt, cartItems, currency, option.id]
    )

    const empty = cartItems.length === 0
    const canPay = !empty && !!quote && !quoting && !loading

    const handlePay = () => {
        if (loading) return
        setError("")
        if (!jwt) return router.push(`/sign-in?redirect=${encodeURIComponent(router.asPath)}`)
        if (!quote) return setError(quoteError?.message || "We could not calculate your total. Please try again.")
        if (!agreed) {
            setConsentError(true)
            consentRef.current?.focus()
            return
        }
        pay({
            items: cartItems.map((i) => ({ id: i.id, type: i.type || "product", quantity: Number(i.quantity || 1) })),
            currency,
            couponCode: quote.coupon?.code,
            expectedTotalMinor: quote.totalMinor, // server rejects with 409 if the price moved
        })
    }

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
                    appliedCode={couponCode}
                    notice={couponNotice}
                    disabled={loading || empty}
                    onApply={applyCoupon}
                    onRemove={() => setCouponCode(null)}
                />

                <dl className="space-y-2 text-gray-300" aria-busy={quoting}>
                    <div className="flex justify-between">
                        <dt>Subtotal</dt>
                        <dd>{quote ? fmt(quote.subtotalMinor) : "—"}</dd>
                    </div>
                    {quote?.discountMinor > 0 && (
                        <div className="flex justify-between text-green-400">
                            <dt>Discount</dt>
                            <dd>-{fmt(quote.discountMinor)}</dd>
                        </div>
                    )}
                    {quote?.feeMinor > 0 && (
                        <div className="flex justify-between">
                            <dt>Service fee</dt>
                            <dd>{fmt(quote.feeMinor)}</dd>
                        </div>
                    )}
                    <div className="flex justify-between border-t border-white/10 pt-3 text-lg font-semibold text-white">
                        <dt>Total</dt>
                        <dd>{quote ? fmt(quote.totalMinor) : "—"}</dd>
                    </div>
                </dl>

                {quoteError && quoteError.code !== "COUPON_INVALID" && (
                    <p role="alert" className="text-xs text-red-400">{quoteError.message}</p>
                )}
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
            {consentError && <p role="alert" className="-mt-3 text-xs text-red-400">Please confirm the box above to continue.</p>}

            {error && (
                <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
            )}

            <button
                type="button"
                onClick={handlePay}
                disabled={!canPay}
                className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-gray-600"
            >
                {loading ? "Processing…" : quote ? `Pay ${fmt(quote.totalMinor)}` : "Calculating…"}
            </button>

            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-gray-500">
                <li className="flex items-center gap-1.5"><LuLock /> Secure payment</li>
                <li className="flex items-center gap-1.5"><LuMail /> Instant email delivery</li>
            </ul>
        </aside>
    )
}
