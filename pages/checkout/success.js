// pages/checkout/success.js
// Where every gateway sends the buyer back. The webhook does the real work; this page confirms with the
// server (which asks the gateway directly if the webhook is late), then shows the keys.
import { useCallback, useEffect, useRef, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { useRouter } from "next/router"
import { useDispatch } from "react-redux"
import { removeFromCart } from "@/store/cartSlice"
import { useAuth } from "@/context/AuthContext"
import { checkoutRequest } from "@/lib/checkoutApi"

const POLL_MS = 3000
const MAX_POLLS = 40 // ~2 minutes, then fall back to "check your email / orders page"

function CopyButton({ text }) {
    const [done, setDone] = useState(false)
    return (
        <button
            type="button"
            onClick={async () => {
                try {
                    await navigator.clipboard.writeText(text)
                    setDone(true)
                    setTimeout(() => setDone(false), 1500)
                } catch {}
            }}
            className="shrink-0 rounded-md bg-white/10 px-3 py-1 text-xs text-white hover:bg-white/20"
        >
            {done ? "Copied" : "Copy"}
        </button>
    )
}

export default function CheckoutSuccess() {
    const router = useRouter()
    const dispatch = useDispatch()
    const { jwt, loading: authLoading } = useAuth()
    const orderNumber = router.query.order

    const [order, setOrder] = useState(null)
    const [timedOut, setTimedOut] = useState(false)
    const [fatal, setFatal] = useState("")
    const cleared = useRef(false)

    const load = useCallback(
        async (attempt) => {
            // From the 2nd poll, nudge the server to confirm with the gateway in case the webhook is late.
            if (attempt >= 1 && attempt % 2 === 1) {
                await checkoutRequest("/payments/verify", { jwt, body: { orderNumber } }).catch(() => {})
            }
            const data = await checkoutRequest(`/orders/my/${encodeURIComponent(orderNumber)}`, { jwt, method: "GET" })
            return data.order
        },
        [jwt, orderNumber]
    )

    useEffect(() => {
        if (authLoading) return
        if (!jwt) {
            router.replace(`/sign-in?redirect=${encodeURIComponent(router.asPath)}`)
            return
        }
        if (!orderNumber) return

        let cancelled = false
        let attempt = 0
        let timer

        const tick = async () => {
            try {
                const next = await load(attempt)
                if (cancelled) return
                setOrder(next)

                const done =
                    (next.paymentStatus === "paid" && (next.keys?.length > 0 || next.awaitingManualDelivery)) ||
                    next.paymentStatus === "failed" ||
                    next.paymentStatus === "expired" ||
                    next.underReview

                if (done) return
            } catch (e) {
                if (cancelled) return
                if (e.status === 404 || e.status === 401) return setFatal("We could not find this order.")
            }
            attempt += 1
            if (attempt >= MAX_POLLS) return setTimedOut(true)
            timer = setTimeout(tick, POLL_MS)
        }

        tick()
        return () => {
            cancelled = true
            clearTimeout(timer)
        }
    }, [authLoading, jwt, orderNumber, load, router])

    // Empty the cart once the order is paid so the buyer isn't asked to pay for the same items again.
    useEffect(() => {
        if (order?.paymentStatus === "paid" && !cleared.current) {
            cleared.current = true
            order.items?.forEach((i) => dispatch(removeFromCart(i.id)))
        }
    }, [order, dispatch])

    const status = (() => {
        if (fatal) return "fatal"
        if (!order) return "loading"
        if (order.underReview) return "review"
        if (order.paymentStatus === "paid") return order.keys?.length ? "ready" : order.awaitingManualDelivery ? "manual" : "preparing"
        if (order.paymentStatus === "failed" || order.paymentStatus === "expired") return "failed"
        return timedOut ? "slow" : "confirming"
    })()

    const symbol = order?.currency === "INR" ? "₹" : order?.currency ? `${order.currency} ` : ""

    return (
        <main className="mx-auto min-h-[60vh] max-w-2xl px-4 py-12 text-white">
            <Head>
                <title>Order status | Keyzoo</title>
                <meta name="robots" content="noindex,nofollow" />
            </Head>

            {status === "loading" || status === "confirming" || status === "preparing" ? (
                <div role="status" className="text-center">
                    <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-blue-500" />
                    <h1 className="text-2xl font-semibold">{status === "preparing" ? "Preparing your keys…" : "Confirming your payment…"}</h1>
                    <p className="mt-2 text-gray-400">This usually takes a few seconds. Please don’t close this page.</p>
                </div>
            ) : null}

            {status === "ready" && (
                <section>
                    <h1 className="text-2xl font-semibold">Thank you! Your keys are ready 🎮</h1>
                    <p className="mt-2 text-gray-400">
                        Order {order.orderNumber}. We also emailed them to <b className="text-gray-200">{order.deliveryEmail}</b>.
                    </p>

                    <ul className="mt-6 space-y-4">
                        {order.items.map((item) => (
                            <li key={`${item.type}-${item.id}`} className="rounded-xl border border-white/10 bg-[#161616] p-4">
                                <p className="font-medium">{item.title} <span className="text-gray-500">× {item.quantity}</span></p>
                                <ul className="mt-3 space-y-2">
                                    {order.keys
                                        .filter((k) => String(k.itemId) === String(item.id) && k.itemType === item.type)
                                        .map((k) => (
                                            <li key={k.keyId} className="flex items-center justify-between gap-3 rounded-lg bg-black/40 px-3 py-2">
                                                <code className="break-all text-sm text-green-300">{k.code}</code>
                                                <CopyButton text={k.code} />
                                            </li>
                                        ))}
                                </ul>
                            </li>
                        ))}
                    </ul>

                    <dl className="mt-6 space-y-1 text-sm text-gray-300">
                        <div className="flex justify-between"><dt>Subtotal</dt><dd>{symbol}{Number(order.subtotalAmount).toFixed(2)}</dd></div>
                        {order.discountAmount > 0 && <div className="flex justify-between text-green-400"><dt>Discount</dt><dd>-{symbol}{Number(order.discountAmount).toFixed(2)}</dd></div>}
                        {order.feeAmount > 0 && <div className="flex justify-between"><dt>Service fee</dt><dd>{symbol}{Number(order.feeAmount).toFixed(2)}</dd></div>}
                        <div className="flex justify-between border-t border-white/10 pt-2 text-base font-semibold text-white"><dt>Total paid</dt><dd>{symbol}{Number(order.totalAmount).toFixed(2)}</dd></div>
                    </dl>

                    <Link href="/" className="mt-8 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500">Continue shopping</Link>
                </section>
            )}

            {(status === "manual" || status === "review" || status === "slow") && (
                <section className="text-center">
                    <h1 className="text-2xl font-semibold">
                        {status === "slow" ? "Still confirming your payment" : "Payment received. We’re preparing your order"}
                    </h1>
                    <p className="mt-2 text-gray-400">
                        {status === "slow"
                            ? "Your bank is taking longer than usual. If you were charged, your keys will be emailed automatically as soon as it confirms."
                            : "Your keys need a little extra time. We’ll email them to you as soon as they’re ready. There’s nothing you need to do."}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">Order {orderNumber}</p>
                    <Link href="/orders" className="mt-6 inline-block rounded-xl bg-white/10 px-6 py-3 font-semibold hover:bg-white/15">View my orders</Link>
                </section>
            )}

            {status === "failed" && (
                <section className="text-center">
                    <h1 className="text-2xl font-semibold">Payment didn’t go through</h1>
                    <p className="mt-2 text-gray-400">You have not been charged. Your cart is still saved, so you can try again.</p>
                    <Link href="/checkout" className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500">Back to checkout</Link>
                </section>
            )}

            {status === "fatal" && (
                <section className="text-center">
                    <h1 className="text-2xl font-semibold">{fatal}</h1>
                    <Link href="/orders" className="mt-6 inline-block rounded-xl bg-white/10 px-6 py-3 font-semibold hover:bg-white/15">View my orders</Link>
                </section>
            )}
        </main>
    )
}
