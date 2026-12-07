// hooks/useCheckoutPayment.js
import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/router"
import { apiFetch } from "@/lib/api"
import { loadScript } from "@/lib/loadScript"

// NEXT_PUBLIC_ is required: a plain process.env.X is undefined in the browser, which silently
// forced Cashfree into "sandbox" in production.
const CASHFREE_MODE = process.env.NEXT_PUBLIC_CASHFREE_ENVIRONMENT === "production" ? "production" : "sandbox"

const SDK = {
    cashfree: { src: "https://sdk.cashfree.com/js/v3/cashfree.js", ready: () => !!window.Cashfree },
    razorpay: { src: "https://checkout.razorpay.com/v1/checkout.js", ready: () => !!window.Razorpay },
}
const ensureSdk = (gateway) => (SDK[gateway] ? loadScript(SDK[gateway].src, SDK[gateway].ready) : Promise.resolve())

const post = (path, jwt, body) =>
    apiFetch(path, {
        method: "POST",
        headers: { Authorization: `Bearer ${jwt}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
    })

export function useCheckoutPayment({ option, jwt, user, brand = "Keyzoo" }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const lock = useRef(false) // a ref blocks double-clicks that state updates are too slow to catch
    const watch = useRef(null)

    const unlock = useCallback(() => {
        clearTimeout(watch.current)
        lock.current = false
        setLoading(false)
    }, [])

    // Warm the SDK as soon as its method is selected, so "Pay" opens instantly. Nothing else is loaded.
    useEffect(() => {
        ensureSdk(option.gateway).catch(() => { })
    }, [option.gateway])

    // Back button from Stripe/Cashfree restores this page from the bfcache with loading still true.
    useEffect(() => {
        const onShow = (e) => e.persisted && unlock()
        window.addEventListener("pageshow", onShow)
        return () => {
            window.removeEventListener("pageshow", onShow)
            clearTimeout(watch.current)
        }
    }, [unlock])

    const pay = useCallback(
        async ({ items, currency, couponCode, expectedTotalMinor }) => {
            if (lock.current) return
            lock.current = true
            setLoading(true)
            setError("")
            let handedOff = false // true once the browser is leaving or a payment window owns the flow

            try {
                // Load the SDK BEFORE creating an order, so a blocked script never leaves an orphan order.
                await ensureSdk(option.gateway)

                const data = await post(`/payments/${option.gateway}/create-checkout`, jwt, {
                    items,
                    currency,
                    couponCode: couponCode || null,
                    paymentMethod: option.id,          // lets the server add the matching service fee
                    expectedTotalMinor,                // lets the server reject a mismatch with what the buyer saw
                })
                const c = data?.checkout

                if (option.gateway === "stripe") {
                    if (!c?.url) throw new Error("Unable to start card checkout. Please try again.")
                    handedOff = true
                    window.location.assign(c.url)
                    watch.current = setTimeout(unlock, 20000) // safety net if the redirect never happens
                    return
                }

                if (option.gateway === "cashfree") {
                    if (!c?.paymentSessionId) throw new Error("Unable to start Cashfree checkout. Please try again.")
                    handedOff = true
                    const cashfree = window.Cashfree({ mode: CASHFREE_MODE })
                    const result = await cashfree.checkout({ paymentSessionId: c.paymentSessionId, redirectTarget: "_self" })
                    if (result?.error) {
                        handedOff = false
                        throw new Error(result.error.message || "Unable to open Cashfree checkout.")
                    }
                    watch.current = setTimeout(unlock, 20000)
                    return
                }

                if (option.gateway === "razorpay") {
                    const orderNumber = data?.order?.orderNumber
                    if (!c?.orderId || !c?.keyId || !c?.amount || !orderNumber) {
                        throw new Error("Unable to start Razorpay checkout. Please try again.")
                    }
                    handedOff = true
                    const rzp = new window.Razorpay({
                        key: c.keyId,
                        amount: c.amount,
                        currency: c.currency || currency,
                        name: brand,
                        description: "Digital game / gift card purchase",
                        order_id: c.orderId,
                        prefill: { email: user?.email || undefined },
                        theme: { color: "#814DE5" },
                        // Never mark the order paid here. The server webhook is the source of truth.
                        handler: () => router.push(`/checkout/success?order=${encodeURIComponent(orderNumber)}`),
                        modal: { ondismiss: unlock },
                    })
                    rzp.on("payment.failed", (r) => {
                        setError(r?.error?.description || "Payment failed. Please try again.")
                        unlock()
                    })
                    rzp.open()
                    return
                }

                throw new Error("This payment method is not available yet.")
            } catch (e) {
                setError(e?.message || "Unable to start checkout. Please try again.")
            } finally {
                if (!handedOff) unlock()
            }
        },
        [option, jwt, user, brand, router, unlock]
    )

    return { pay, loading, error, setError }
}