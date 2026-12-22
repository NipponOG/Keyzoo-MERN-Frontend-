// hook/useCheckoutPayment.js
// Starts a payment with the right gateway. The server creates the order and decides the amount;
// this hook only opens the gateway UI. Fulfilment happens on the server (webhook), never here.
//
// Needs:  npm i @cashfreepayments/cashfree-js
// Env:    NEXT_PUBLIC_CASHFREE_MODE=sandbox|production
import { useCallback, useState } from "react"
import { useRouter } from "next/router"
import { checkoutRequest } from "@/lib/checkoutApi"

function loadRazorpayScript() {
    return new Promise((resolve, reject) => {
        if (window.Razorpay) return resolve()
        const script = document.createElement("script")
        script.src = "https://checkout.razorpay.com/v1/checkout.js"
        script.onload = resolve
        script.onerror = () => reject(new Error("Could not load Razorpay. Check your connection and try again."))
        document.body.appendChild(script)
    })
}

export function useCheckoutPayment({ option, jwt, user, onQuoteChanged }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const pay = useCallback(
        async ({ items, currency, couponCode, expectedTotalMinor }) => {
            setLoading(true)
            setError("")

            try {
                const data = await checkoutRequest(`/payments/${option.gateway}/create-checkout`, {
                    jwt,
                    body: { items, currency, couponCode, paymentMethod: option.id, expectedTotalMinor, phone: user?.phone || undefined },
                })

                const successUrl = `/checkout/success?order=${encodeURIComponent(data.order.orderNumber)}`

                if (option.gateway === "stripe") {
                    window.location.assign(data.checkout.url) // leaves the page; keep the spinner on
                    return
                }

                if (option.gateway === "cashfree") {
                    const { load } = await import("@cashfreepayments/cashfree-js")
                    const cashfree = await load({ mode: process.env.NEXT_PUBLIC_CASHFREE_MODE === "production" ? "production" : "sandbox" })
                    // Cashfree redirects to the return_url the server set (the success page).
                    await cashfree.checkout({ paymentSessionId: data.checkout.paymentSessionId, redirectTarget: "_self" })
                    return
                }

                if (option.gateway === "razorpay") {
                    await loadRazorpayScript()
                    const rzp = new window.Razorpay({
                        key: data.checkout.keyId,
                        order_id: data.checkout.orderId,
                        amount: data.checkout.amount,
                        currency: data.checkout.currency,
                        name: "Keyzoo",
                        description: `Order ${data.order.orderNumber}`,
                        prefill: { email: user?.email, contact: user?.phone },
                        theme: { color: "#2563eb" },
                        // The success page confirms with the server; this only navigates.
                        handler: () => router.push(successUrl),
                        modal: { ondismiss: () => setLoading(false) },
                    })
                    rzp.on("payment.failed", (r) => {
                        setError(r?.error?.description || "Payment failed. You have not been charged. Please try again.")
                        setLoading(false)
                    })
                    rzp.open()
                    return
                }

                throw new Error("Unsupported payment method.")
            } catch (e) {
                if (e.code === "TOTAL_CHANGED") onQuoteChanged?.()
                setError(e.message || "Payment could not be started. Please try again.")
                setLoading(false)
            }
        },
        [option, jwt, user, router, onQuoteChanged]
    )

    return { pay, loading, error, setError }
}
