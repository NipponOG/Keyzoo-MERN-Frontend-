// pages/checkout/index.js
import { useCallback, useEffect, useMemo, useState } from "react"
import Head from "next/head"
import Link from "next/link"
import { useRouter } from "next/router"
import { useDispatch, useSelector } from "react-redux"
import { removeFromCart, increaseQuantity, decreaseQuantity } from "@/store/cartSlice"
import { useAuth } from "@/context/AuthContext"
import useCurrency from "@/hook/useCurrency"
import useCheckoutOptions from "@/hook/useCheckoutOptions"
import EmailStep from "@/components/Checkout/EmailStep"
import PaymentMethods from "@/components/Checkout/PaymentMethods"
import OrderSummary from "@/components/Checkout/OrderSummary"
import { PAYMENT_OPTIONS } from "@/components/Checkout/checkoutConfig"

export default function Checkout() {
    const router = useRouter()
    const dispatch = useDispatch()
    const { jwt, user, loading: authLoading } = useAuth()
    const { code } = useCurrency()
    const cartItems = useSelector((s) => s.cart.cartItems)
    const [paymentId, setPaymentId] = useState(PAYMENT_OPTIONS[0].id)

    // The catalogue decides the charge currency. Prefer what the cart items are priced in over the display currency.
    const currency = cartItems[0]?.currency || code || "INR"
    const serverOptions = useCheckoutOptions(currency)

    // If the selected method can't charge this currency (e.g. Razorpay with USD), move to the first one that can.
    useEffect(() => {
        const current = serverOptions[paymentId]
        if (current && !current.available) {
            const next = PAYMENT_OPTIONS.find((o) => serverOptions[o.id]?.available)
            if (next) setPaymentId(next.id)
        }
    }, [serverOptions, paymentId])

    const option = useMemo(() => PAYMENT_OPTIONS.find((o) => o.id === paymentId) ?? PAYMENT_OPTIONS[0], [paymentId])
    const cancelled = router.query.payment === "cancelled"

    useEffect(() => {
        if (!authLoading && !jwt) router.replace(`/sign-in?redirect=${encodeURIComponent(router.asPath)}`)
    }, [authLoading, jwt, router])

    const onRemove = useCallback((id) => dispatch(removeFromCart(id)), [dispatch])
    const onIncrease = useCallback((id) => dispatch(increaseQuantity(id)), [dispatch])
    const onDecrease = useCallback((id) => dispatch(decreaseQuantity(id)), [dispatch])

    const head = (
        <Head>
            <title>Checkout | Keyzoo</title>
            <meta name="robots" content="noindex,nofollow" />
        </Head>
    )

    if (authLoading || !jwt) {
        return (
            <main className="mx-auto min-h-screen max-w-7xl px-3 py-10 sm:px-6">
                {head}
                <div className="h-64 animate-pulse rounded-2xl bg-[#161616]" />
            </main>
        )
    }

    if (!cartItems.length) {
        return (
            <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center text-white">
                {head}
                <h1 className="text-2xl font-semibold">Your cart is empty</h1>
                <p className="mt-2 text-gray-400">Add a game or gift card and it will show up here.</p>
                <Link href="/" className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500">
                    Browse the store
                </Link>
            </main>
        )
    }

    return (
        <main className="min-h-screen px-3 py-10 text-white sm:px-6">
            {head}
            <div className="mx-auto max-w-7xl">
                <h1 className="mb-8 text-3xl font-semibold tracking-tight">Checkout</h1>

                {cancelled && (
                    <p role="status" className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                        Payment was cancelled and you have not been charged. You can try again below.
                    </p>
                )}

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
                    <div className="space-y-6">
                        <EmailStep email={user?.email} />
                        <PaymentMethods options={PAYMENT_OPTIONS} serverOptions={serverOptions} selectedId={paymentId} onSelect={setPaymentId} />
                    </div>

                    <div className="lg:sticky lg:top-[120px]">
                        <OrderSummary
                            cartItems={cartItems}
                            option={option}
                            currency={currency}
                            onRemove={onRemove}
                            onIncrease={onIncrease}
                            onDecrease={onDecrease}
                        />
                    </div>
                </div>
            </div>
        </main>
    )
}
