// data/legal/policyConfig.js
// SINGLE SOURCE OF TRUTH for every number, window, fee and contact used by the Terms,
// Privacy and Refund pages. Change a value here and all three documents stay consistent.
// Values in [brackets] are placeholders you must fill in. Defaults reflect what the
// competitor benchmark (Driffle, G2A, Eneba, Green Man Gaming) shows is normal or better.

export const policy = {
    brand: "Keyzoo",
    updated: "December 7, 2026",

    company: {
        legalName: "[Company Legal Name]",
        address: "[Registered address]",
        regNo: "[Company registration no.]",
        taxNo: "[VAT / GST no.]",
        governingLaw: "[Governing country / state]",
        courts: "[City, Country]",
    },

    contact: {
        support: "support@keyzoo.example",
        privacy: "privacy@keyzoo.example",
        grievance: "grievance@keyzoo.example",
        grievanceOfficer: "[Grievance Officer name]",
        legal: "legal@keyzoo.example",
        helpPath: "/support",
    },

    minAge: 18,

    // Fees. We are the only seller, so there is no commission, vendor fee or payout fee.
    // What remains is a customer-facing SERVICE FEE that recovers payment-gateway cost. It is shown
    // as its own line at checkout, before payment, the same disclosure pattern Driffle and Eneba use.
    fees: {
        serviceFeeEnabled: true,
        label: "Service fee",
        feeTaxable: true,                 // tax is calculated on price + fee. Confirm with your accountant.
        paidProtectionAddOn: false,       // G2A-style Shield/Protect. Keep false: refunds should be free.
        preTickedAddOns: false,           // pre-ticked paid extras are banned for EU consumers
        priceErrorRule: "cancel and fully refund before delivery",
    },

    payments: {
        displayCurrency: "USD",
        gateways: [
            { id: "stripe", name: "Stripe", regions: "most countries" },
            { id: "razorpay", name: "Razorpay", regions: "India" },
            { id: "cashfree", name: "Cashfree Payments", regions: "India" },
        ],
        // Fee = percent of the order value (after discounts) + a fixed part in MINOR units (cents, paise).
        // PLACEHOLDER RATES. Set each to your real gateway cost plus any margin you want to keep.
        // Minor units assume 2-decimal currencies.
        methods: {
            card: { label: "Cards (credit and debit)", percent: 2.9, fixedMinor: { USD: 30, EUR: 25, GBP: 20 } },
            digitalWallet: { label: "Apple Pay and Google Pay", percent: 2.9, fixedMinor: { USD: 30, EUR: 25, GBP: 20 } },
            upi: { label: "UPI", percent: 0, fixedMinor: {} },
            netbanking: { label: "Net banking", percent: 1.5, fixedMinor: {} },
            mobileWallet: { label: "Mobile wallets (India)", percent: 2, fixedMinor: {} },
            storeWallet: { label: "Wallet balance", percent: 0, fixedMinor: {} },
        },
        autoReversalDays: 7,              // failed payment where money left the account
        refundTimelines: {                // what banks typically need AFTER we issue a refund
            card: "5 to 10 business days",
            upi: "3 to 7 business days",
            netbanking: "5 to 7 business days",
            wallet: "instantly",
        },
    },

    // Change-of-mind window.
    withdrawal: {
        days: 14,                         // Driffle and Eneba: 14 days while unrevealed. GMG: 7 days.
        unrevealedOnly: true,
        autoRevealedAfterDays: 14,        // an unrevealed key counts as revealed when the window ends
        lostOnceDelivered: "key or credentials revealed, or the content downloaded or redeemed",
    },

    // Faulty, invalid, already-used or misdescribed content.
    faulty: {
        fastTrackDays: 30,                // self-service fast track. Legal rights are NOT limited by this.
        firstResponseHours: 48,
        resolutionBusinessDays: 5,
        evidence: "your order number and a screenshot of the error or redemption message",
    },

    refunds: {
        method: "the original payment method",
        cardTimeline: "5 to 10 business days",
        statutoryRefundDays: 14,          // EU/UK: refund within 14 days of a valid withdrawal notice
        walletOnlyIfChosen: true,         // Driffle sometimes forces wallet credit, a top Trustpilot complaint
    },

    preorders: {
        cancelBeforeDelivery: true,
        lateRefundDays: 14,              // refund in full if not delivered within 14 days of release
    },

    giftCards: {
        expiryYears: null,                // null = no expiry. GMG uses 2 years; some US states require longer.
        purchasesBuyGiftCards: false,
    },

    wallet: {
        withdrawable: false,
        expires: false,
    },

    retention: {
        orders: "up to 7 years, to meet tax and accounting law",
        account: "until you close your Account, then up to 30 days",
        support: "3 years after the ticket closes",
        fraud: "up to 5 years where a fraud or chargeback risk was recorded",
        marketing: "until you unsubscribe",
        logs: "up to 13 months",
    },
}