// data/legal/refund.js
// Single-seller Refund Policy. All windows and timelines come from policyConfig.js.
// Starting-point copy: have counsel confirm it against consumer law in your target countries.
import { policy as P } from "./policyConfig"

const TL = { card: "Cards", upi: "UPI", netbanking: "Net banking", wallet: "Wallet balance" }
const w = P.withdrawal
const f = P.faulty

export const refund = {
    title: "Refund Policy",
    updated: P.updated,
    summary: "When you can get your money back, how to ask, and how long it takes.",
    highlights: [
        { t: `${w.days} days to change your mind`, d: "Cancel for a refund while your key or credentials are still unrevealed." },
        { t: "Faulty key? We fix it", d: `We replace or refund invalid, used or misdescribed content. First reply within ${f.firstResponseHours} hours.` },
        { t: "Money goes back where it came from", d: `Refunds go to ${P.refunds.method}, not forced store credit.` },
    ],
    sections: [
        {
            id: "overview", title: "Overview", clauses: [
                `This policy explains your options when you buy Digital Content from ${P.brand}. Different products follow different rules, so find your product type below.`,
                "Your legal rights as a consumer always apply on top of this policy. Nothing here limits them.",
            ]
        },
        {
            id: "change-of-mind", title: `Changing Your Mind (${w.days} Days)`, clauses: [
                `You may cancel any order for any reason within ${w.days} days of purchase and get a full refund, as long as the key, code or account credentials have not been Revealed.`,
                `The key counts as Revealed once it is displayed, redeemed or downloaded. If you do not reveal it, it counts as Revealed when the ${w.autoRevealedAfterDays}-day window ends and a change-of-mind refund is no longer available.`,
                "You do not need to explain why, and no screenshots are needed. Use the refund button on your order page before you reveal the key.",
                "At checkout you confirm that you want delivery to start immediately and understand that revealing the content ends this right for what you revealed.",
            ]
        },
        {
            id: "faulty-content", title: "Invalid, Used or Misdescribed Content", clauses: [
                "If a key does not work, was already used, is for the wrong region or platform, or does not match its listing, we will replace it or refund you after a quick check.",
                {
                    text: "To speed things up, send:", items: [
                        f.evidence,
                        "a short description of what happened",
                        "the account or region you tried to redeem on",
                    ]
                },
                `Report within ${f.fastTrackDays} days for the fast track. After that we still review every case, and the time limits in your consumer-law rights are not shortened by this policy.`,
                "Please do not change account credentials or contact the Publisher before telling us, as that can slow a replacement.",
                `We reply within ${f.firstResponseHours} hours on business days and aim to resolve cases within ${f.resolutionBusinessDays} business days.`,
            ]
        },
        {
            id: "wrong-or-duplicate", title: "Wrong or Duplicate Orders", clauses: [
                "Bought the wrong edition or the same item twice? Contact us before revealing either key and we will cancel the extra one.",
                "If we sent the wrong product, we correct it at no cost.",
            ]
        },
        {
            id: "pre-orders", title: "Pre-orders", clauses: [
                `Cancel a pre-order any time before delivery for a full refund.`,
                `If a pre-order is not delivered within ${P.preorders.lateRefundDays} days of the release date, or the release is cancelled, we refund it in full.`,
            ]
        },
        {
            id: "topups", title: "Top-ups and In-Game Currency", clauses: [
                "Top-ups are applied directly to a third-party account and cannot be reversed once processed.",
                "A refund or resolution is available where the top-up fails, is delayed beyond what the listing states, or is sent to the wrong account because of our error.",
                "Check the account ID and region carefully before you pay.",
            ]
        },
        {
            id: "gift-cards-wallet", title: "Gift Cards and Wallet", clauses: [
                "A gift card that has not been redeemed can be cancelled within the change-of-mind window. Once redeemed, its balance is treated as Wallet credit.",
                "Wallet credit is not refundable as cash unless the law requires.",
                "Orders paid with Wallet credit are refunded to the Wallet.",
            ]
        },
        {
            id: "not-refundable", title: "When Refunds Aren’t Available", clauses: [
                {
                    text: "We cannot refund:", items: [
                        "keys revealed or redeemed that work as described",
                        "dissatisfaction with a game, or a device that does not meet system requirements stated on the listing",
                        "regional or platform restrictions that were shown clearly before purchase",
                        "orders made through a VPN or proxy that misstated your location",
                        "orders cancelled for fraud, chargeback abuse or promotion abuse",
                    ]
                },
                "If the Publisher blocks content we supplied for a reason on our side, this list does not apply and we replace or refund it.",
            ]
        },
        {
            id: "how-to-request", title: "How to Request a Refund", clauses: [
                {
                    text: "Choose the route that fits your case:", items: [
                        "Unrevealed key: open the order page and press the refund button before revealing the key.",
                        "Order confirmation email: use the link in the email to reach the same page.",
                        `Faulty, used or wrong content: open a ticket at ${P.contact.helpPath} or email ${P.contact.support}.`,
                    ]
                },
            ]
        },
        {
            id: "how-refunds-are-paid", title: "How and When Refunds Are Paid", defs: Object.entries(P.payments.refundTimelines).map(([k, v]) => [TL[k], v]), clauses: [
                `Refunds go back through the same payment gateway and method you used, unless you choose Wallet credit. That keeps your money traceable.`,
                `Approved refunds are issued without delay and within ${P.refunds.statutoryRefundDays} days of a valid cancellation. The times above are what banks and wallets typically need after we issue the refund.`,
                "If a whole order is cancelled or refunded, the service fee is refunded too. For a partial refund, the fee is refunded in proportion.",
                "Payment gateways keep their own processing charges when a payment is refunded. We cover that cost and never deduct it from your refund.",
            ]
        },
        {
            id: "chargebacks", title: "Chargebacks", clauses: [
                "Please contact us before disputing a charge with your bank. We usually resolve things faster, and a dispute can freeze related Orders and Wallet credit while it is reviewed.",
            ]
        },
        {
            id: "contact", title: "Need Help?", clauses: [
                `Reach support through the help centre (${P.contact.helpPath}) or at ${P.contact.support} and include your order number.`,
            ]
        },
    ],
}