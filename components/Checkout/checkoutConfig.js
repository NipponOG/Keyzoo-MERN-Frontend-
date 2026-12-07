// components/Checkout/checkoutConfig.js
// `id` is what we send to the server, `gateway` picks the route, `feeMethod` is a key in
// policy.payments.methods (data/legal/policyConfig.js) so the fee here matches your Terms.
export const PAYMENT_OPTIONS = [
    { id: "stripe-card", gateway: "stripe", name: "Debit / Credit Card", hint: "Visa, Mastercard and more", logo: "/payments_payicon/visa.svg", feeMethod: "card" },
    { id: "stripe-amex", gateway: "stripe", name: "AMEX", hint: "American Express", logo: "/payments_payicon/amex.svg", feeMethod: "card" },
    { id: "cashfree", gateway: "cashfree", name: "Cashfree", hint: "UPI, cards, net banking", logo: "/payments_payicon/Cashfree_Payments_idzBxeINHs_0.svg", feeMethod: "indiaCheckout" },
    { id: "razorpay", gateway: "razorpay", name: "Razorpay", hint: "UPI, cards, net banking, wallets", logo: "/payments_payicon/Razorpay_idJPs0Yq7Y_1.svg", feeMethod: "indiaCheckout" },
]