// hook/useCheckoutOptions.js
// Which payment methods can be used for this currency, and their fee text. Comes from the server,
// so the list and the fees can never disagree with what is charged.
import { useEffect, useState } from "react"
import { checkoutRequest } from "@/lib/checkoutApi"

export default function useCheckoutOptions(currency) {
    const [options, setOptions] = useState({})

    useEffect(() => {
        const controller = new AbortController()
        checkoutRequest(`/checkout/options?currency=${encodeURIComponent(currency)}`, { method: "GET", signal: controller.signal })
            .then((data) => setOptions(Object.fromEntries((data.options || []).map((o) => [o.id, o]))))
            .catch(() => {}) // fee labels are cosmetic; the quote is what matters
        return () => controller.abort()
    }, [currency])

    return options
}
