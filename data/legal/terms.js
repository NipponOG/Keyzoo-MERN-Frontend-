// data/legal/terms.js
// Single-seller (no vendors) Terms and Conditions. All numbers come from policyConfig.js.
// DEMO / STARTING-POINT COPY: original wording informed by a competitor benchmark.
// Have a qualified lawyer adapt it to your company and target countries before launch.
import { policy as P } from "./policyConfig"
import { calcServiceFee, feeSchedule, describeRule } from "@/lib/fees"

const gateways = P.payments.gateways.map((g) => g.name).join(", ")
const ex = calcServiceFee({ amountMinor: 2000, method: "card", currency: P.payments.displayCurrency })
const cur = P.payments.displayCurrency
const fmt = (m) => new Intl.NumberFormat("en", { style: "currency", currency: cur }).format(m / 100)

const gc = P.giftCards.expiryYears
    ? `Gift cards expire ${P.giftCards.expiryYears} years after issue, where the law allows.`
    : "Gift cards do not expire."

export const terms = {
    title: "Terms and Conditions",
    updated: P.updated,
    summary: `The rules for buying digital game keys, gift cards and top-ups from ${P.brand}.`,
    highlights: [
        { t: "We’re the seller", d: `You buy directly from ${P.company.legalName}. There are no third-party vendors, so one team is accountable.` },
        { t: "The price you see is the price", d: "Tax and any service fee appear as their own lines before you pay, with no pre-ticked extras." },
        { t: `${P.withdrawal.days}-day change of mind`, d: "Not revealed your key yet? You can cancel within the window for a refund." },
    ],
    sections: [
        {
            id: "general-provisions", title: "General Provisions", clauses: [
                `These Terms govern your use of the ${P.brand} website and apps (the Platform) and every purchase you make on it.`,
                `${P.brand} is operated by ${P.company.legalName}, ${P.company.address} (registration no. ${P.company.regNo}, tax no. ${P.company.taxNo}). We sell Digital Content directly. We do not host third-party sellers.`,
                "These Terms work together with the Refund Policy and Privacy Policy. If they conflict on a refund matter, the Refund Policy applies. Nothing here reduces your legal rights as a consumer.",
            ]
        },
        {
            id: "definitions", title: "Definitions", defs: [
                ["Account", "Your registered profile on the Platform."],
                ["Digital Content", "Game keys, activation codes, gift cards, subscription codes and top-ups we sell."],
                ["Order", "A request to buy Digital Content that we have accepted."],
                ["Publisher", "The company that owns or runs the game, platform or service the Digital Content is redeemed on."],
                ["Revealed", "The key, code or credentials have been displayed to you, or the content has been redeemed or downloaded."],
                ["Wallet", `Store credit held on your Account with ${P.brand}.`],
                ["We, us", P.company.legalName],
            ]
        },
        {
            id: "using-the-store", title: "Eligibility and Acceptance", clauses: [
                `You must be at least ${P.minAge}, or the age of majority where you live, to place an Order.`,
                "You accept these Terms when you register or place an Order, using the action shown at that step.",
                "You confirm you are not barred from using the Platform by sanctions or other laws that apply to you. We may refuse or cancel an Order, with a refund, where needed to comply with them.",
                "Give us your real country of residence and billing details. Do not use a VPN or proxy to hide your location or to buy content meant for another region.",
            ]
        },
        {
            id: "prices-taxes-fees", title: "Prices, Taxes and Fees", clauses: [
                "The price of an Order is shown in your chosen currency before you pay. It includes applicable VAT, GST or sales tax for your billing country.",
                `A ${P.fees.label.toLowerCase()} for the payment method you choose is added as a separate line before you pay. It is explained in Payment Methods and Service Fee below and is included in the total shown at checkout.`,
                "Banks and card issuers may add currency-conversion or foreign-transaction charges. We do not control these.",
                "Prices and promotions can change at any time but never affect an Order already confirmed.",
                "If we price an item wrongly and the error is obvious, we may " + P.fees.priceErrorRule + ".",
                "We never add paid extras to your basket by default. Anything optional is shown separately and needs your clear choice.",
            ]
        },
        {
            id: "payments-and-fees", title: "Payment Methods and Service Fee", defs: feeSchedule(), clauses: [
                `Payments are processed by independent payment gateways: ${gateways}. We choose the gateway by your country, currency and payment method, and the gateway’s own terms also apply to your payment.`,
                `The ${P.fees.label.toLowerCase()} depends on the payment method you pick (see the schedule above). It is a percentage of your order value, plus a small fixed amount for some currencies. Example: a ${fmt(2000)} order paid by card (${describeRule(ex.rule, cur)}) has a fee of ${fmt(ex.feeMinor)} and a total of ${fmt(ex.totalMinor)}.`,
                "Payments made with Wallet balance carry no service fee.",
                "The fee helps cover payment processing, fraud screening and support. It is not a commission to any third-party seller, because we sell directly.",
                "The fee and final total are shown before you confirm payment. We never add charges after you confirm, and we never charge more than the total shown.",
                "Where the law forbids charging a fee for a payment method in your country, we do not charge it.",
                "We do not see or store your full card number. If you save a card, the gateway stores a secure token.",
                "Your bank may ask you to confirm the payment, for example with 3-D Secure or an OTP. If authentication fails, the order is not placed.",
                `If a payment fails but money leaves your account, the gateway normally reverses it automatically within ${P.payments.autoReversalDays} days. If it does not, send us the payment reference and we will help.`,
            ]
        },
        {
            id: "orders-delivery", title: "Orders and Delivery", clauses: [
                "An Order is confirmed when we email you a confirmation and make the Digital Content available on your order page.",
                "Most Digital Content is delivered immediately. Check your spam folder and your order page if an email does not arrive.",
                "We may run fraud and payment checks that delay or decline an Order. If we decline it, you are not charged or you are refunded in full.",
                "Each listing states any regional, platform or age restriction. Check it before buying.",
            ]
        },
        {
            id: "digital-content", title: "Digital Content and Licences", clauses: [
                "Digital Content gives you a licence to redeem and use the product on the Publisher’s platform. It does not give you ownership of the product.",
                "The Publisher’s own terms apply to your use. Publishers may change, suspend or end access, and we are not the Publisher.",
                "Digital Content is for your personal, non-commercial use. Do not resell it or use it to supply others for profit. For bulk orders, contact us.",
                "If a Publisher revokes content we supplied because of a problem on our side, we will replace it or refund you.",
            ]
        },
        {
            id: "withdrawal-and-refunds", title: "Cancelling, Refunds and Faulty Content", clauses: [
                `You may cancel within ${P.withdrawal.days} days of purchase for a refund, as long as the key or credentials have not been Revealed. Full details are in the Refund Policy.`,
                "Where the law gives you a right to cancel, you agree at checkout that delivery starts immediately and acknowledge that revealing the content ends that right for the content you reveal.",
                "If Digital Content does not work, is already used, or is not as described, we will replace it or refund you. This is in addition to your legal rights, which are not affected.",
            ]
        },
        {
            id: "accounts", title: "Accounts", clauses: [
                "Keep one Account per person and keep your details current.",
                "Keep your password secure and tell us at once if you suspect misuse. You are responsible for activity on your Account unless we failed to protect it.",
                "We use automated tools, including third-party fraud screening, to detect fraud and abuse. If a decision seems wrong, contact support and a person will review it.",
            ]
        },
        {
            id: "wallet-gift-cards-promos", title: "Wallet, Gift Cards and Promotions", clauses: [
                `Wallet credit can only be spent on ${P.brand} purchases. It cannot be withdrawn, transferred for value or exchanged for cash, except where the law requires.` + (P.wallet.expires ? "" : " It does not expire."),
                `${gc} Gift cards cannot be reloaded or resold, and ${P.giftCards.purchasesBuyGiftCards ? "may" : "cannot"} be used to buy other gift cards.`,
                "We are not responsible for gift cards that are lost, shared or used without your permission.",
                "Promo codes are single-use per customer unless stated, cannot be combined unless stated, and have no cash value. We may withdraw credit or codes obtained by fraud or abuse.",
                `Refunds go to ${P.refunds.method} unless you choose Wallet credit.`,
            ]
        },
        {
            id: "acceptable-use", title: "Acceptable Use", clauses: [
                {
                    text: "You agree not to:", items: [
                        "give false information or impersonate anyone",
                        "use stolen payment methods or other people’s Accounts",
                        "create several Accounts to abuse promotions",
                        "scrape the Platform or use its content to train AI models without our written permission",
                        "attack, probe or overload the Platform",
                        "post fake reviews or pay for them",
                    ]
                },
                "We may cancel Orders and close Accounts that break these rules, and refund the original payment method unless the law requires otherwise.",
            ]
        },
        {
            id: "intellectual-property", title: "Intellectual Property", clauses: [
                `The Platform, its design and our content belong to ${P.company.legalName} or its licensors. Game titles, logos and artwork belong to their owners and appear for identification only.`,
                "You may use the Platform for personal browsing and purchasing. Any other use needs our written permission.",
            ]
        },
        {
            id: "third-party-platforms", title: "Third-Party Platforms and Links", clauses: [
                "We link to Publisher platforms and payment providers. Their terms and privacy notices apply there, and we are not responsible for their content or availability.",
            ]
        },
        {
            id: "availability-changes", title: "Availability and Changes", clauses: [
                "We aim to keep the Platform available but may pause it for maintenance or security.",
                "We may update these Terms for a valid reason, such as a change in law or in our services. We announce material changes on the Platform. They never apply to an Order already placed.",
            ]
        },
        {
            id: "liability", title: "Liability", clauses: [
                "Nothing in these Terms limits liability for death or personal injury caused by negligence, fraud, or anything else the law does not allow us to limit. Your consumer rights are not affected.",
                "Subject to that, we are liable for foreseeable loss caused by our breach of these Terms. Our total liability for an Order is limited to the price you paid for it.",
                "We do not supply the Platform for business use and are not liable for lost profit or business loss.",
                "Digital Content depends on third-party platforms. Where an outage there is not our fault, our remedy is limited to replacement or refund under the Refund Policy.",
            ]
        },
        {
            id: "events-outside-control", title: "Events Outside Our Control", clauses: [
                "We are not liable for delay or failure caused by events beyond our reasonable control, such as outages of payment or Publisher platforms, cyber-attacks, disasters or government action.",
                "This never removes your right to a refund for Digital Content that is not delivered.",
            ]
        },
        {
            id: "complaints", title: "Complaints", clauses: [
                `Contact support through the help centre (${P.contact.helpPath}) or at ${P.contact.support}. We reply within ${P.faulty.firstResponseHours} hours on business days and aim to resolve most cases within ${P.faulty.resolutionBusinessDays} business days.`,
                "If we cannot resolve it, you can still use any consumer dispute body or court available to you.",
            ]
        },
        {
            id: "termination", title: "Closing and Suspending Accounts", clauses: [
                "You can close your Account at any time from settings. Orders already placed and your refund rights are not affected.",
                "We may suspend or close an Account for serious or repeated breaches, fraud, or legal reasons, and we will explain why unless the law prevents it.",
                `Unused Wallet credit is paid back to you on closure where you did not breach these Terms.`,
            ]
        },
        {
            id: "governing-law", title: "Governing Law and Disputes", clauses: [
                `These Terms are governed by the laws of ${P.company.governingLaw}. You keep the mandatory consumer protections of the country where you live.`,
                `Disputes go to the courts of ${P.company.courts}, unless mandatory law lets you sue in your home courts.`,
                "Please contact us first. Most issues are solved faster that way.",
            ]
        },
        {
            id: "miscellaneous", title: "Miscellaneous", clauses: [
                "If part of these Terms is unenforceable, the rest still applies.",
                "Not enforcing a right straight away does not mean we give it up.",
                "You may not transfer your rights under these Terms. We may transfer ours to a successor business if your rights are not reduced.",
                `The English version prevails over translations. Legal notices: ${P.contact.legal}.`,
            ]
        },
    ],
}