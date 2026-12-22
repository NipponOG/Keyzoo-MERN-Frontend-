// components/Checkout/checkoutConfig.js
// Display data only. `id` is sent to the server, `gateway` picks the route.
// Fees and availability come from the server (GET /checkout/options), not from here.
export const PAYMENT_OPTIONS = [
    { id: "stripe-card", gateway: "stripe", name: "Debit / Credit Card", hint: "Visa, Mastercard and more", logo: "/payments_payicon/visa.svg" },
    { id: "stripe-amex", gateway: "stripe", name: "AMEX", hint: "American Express", logo: "/payments_payicon/amex.svg" },
    { id: "cashfree", gateway: "cashfree", name: "Cashfree", hint: "UPI, cards, net banking", logo: "/payments_payicon/Cashfree_Payments_idzBxeINHs_0.svg" },
    { id: "razorpay", gateway: "razorpay", name: "Razorpay", hint: "UPI, cards, net banking, wallets", logo: "/payments_payicon/Razorpay_idJPs0Yq7Y_1.svg" },
]
