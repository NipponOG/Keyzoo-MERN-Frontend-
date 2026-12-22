// hook/useCheckoutQuote.js
// The server prices the cart (items, coupon, payment fee). The UI only displays the result and sends
// quote.totalMinor back as `expectedTotalMinor`, so a stale price is caught instead of silently charged.
import { useCallback, useEffect, useMemo, useState } from "react"
import { checkoutRequest } from "@/lib/checkoutApi"

export default function useCheckoutQuote({ jwt, cartItems, currency, couponCode, paymentMethod }) {
    const [quote, setQuote] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [nonce, setNonce] = useState(0)

    const items = useMemo(
        () => cartItems.map((i) => ({ id: i.id, type: i.type || "product", quantity: Number(i.quantity || 1) })),
        [cartItems]
    )
    const key = JSON.stringify([items, currency, couponCode, paymentMethod, nonce])

    useEffect(() => {
        if (!jwt || !items.length || !paymentMethod) {
            setQuote(null)
            setLoading(false)
            return
        }

        const controller = new AbortController()
        setLoading(true)

        const timer = setTimeout(async () => {
            try {
                const data = await checkoutRequest("/checkout/quote", {
                    jwt,
                    signal: controller.signal,
                    body: { items, currency, couponCode: couponCode || undefined, paymentMethod },
                })
                setQuote(data.quote)
                setError(null)
            } catch (e) {
                if (e.name === "AbortError") return
                setQuote(null)
                setError({ message: e.message, code: e.code })
            } finally {
                if (!controller.signal.aborted) setLoading(false)
            }
        }, 250)

        return () => {
            clearTimeout(timer)
            controller.abort()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [jwt, key])

    const refresh = useCallback(() => setNonce((n) => n + 1), [])

    return { quote, loading, error, refresh }
}
