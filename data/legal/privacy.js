// data/legal/privacy.js
// Single-seller Privacy Policy. Starting-point copy: have counsel adapt it to your real data flows.
import { policy as P } from "./policyConfig"

export const privacy = {
    title: "Privacy Policy",
    updated: P.updated,
    summary: "What personal data we collect, why, who sees it, how long we keep it, and the choices you have.",
    highlights: [
        { t: "We don’t sell your data", d: "We share it only to take payment, deliver your order, prevent fraud or meet legal duties." },
        { t: "Cards stay with processors", d: "Full card numbers go to our payment partners, not to our servers." },
        { t: "You stay in control", d: "Access, correct, export or delete your data, and opt out of marketing at any time." },
    ],
    sections: [
        {
            id: "who-we-are", title: "Who We Are", clauses: [
                `${P.company.legalName} (${P.company.address}) operates ${P.brand} and is the controller of the personal data described here.`,
                `Privacy questions and requests: ${P.contact.privacy}.`,
            ]
        },
        {
            id: "data-we-collect", title: "Data We Collect", clauses: [
                {
                    text: "Data you give us:", items: [
                        "account details such as name, email, password and country",
                        "billing details and order history",
                        "support messages and attachments",
                        "reviews and survey answers",
                    ]
                },
                {
                    text: "Data collected automatically:", items: [
                        "device, browser, IP address and approximate location",
                        "pages viewed, basket activity and referral source",
                        "security and fraud signals such as device fingerprints",
                    ]
                },
                {
                    text: "Data from others:", items: [
                        "payment providers confirming a payment, refund or chargeback",
                        "fraud-screening services",
                        "analytics and advertising partners, where you consented",
                    ]
                },
            ]
        },
        {
            id: "how-we-use-data", title: "How and Why We Use Your Data", clauses: [
                {
                    text: "Each use has a legal basis:", items: [
                        "to create your Account, take payment and deliver Orders (contract)",
                        "to detect fraud, secure the Platform and handle disputes (legitimate interests)",
                        "to meet tax, accounting and sanctions duties (legal obligation)",
                        "to send marketing and use optional cookies (consent, or soft opt-in where the law allows)",
                        "to improve the Platform and customer support (legitimate interests)",
                    ]
                },
                "We do not make decisions with legal effect about you solely by automated means without a way to have a person review them. Fraud tools may decline or hold an Order, and support can review that.",
            ]
        },
        {
            id: "payments", title: "Payments and Payment Gateways", clauses: [
                `Payments are handled by independent payment gateways (${P.payments.gateways.map((g) => g.name).join(", ")}). They collect your payment details directly, run bank authentication and fraud checks, and send us a confirmation, the payment method, the last digits of your card and your billing country.`,
                "We do not receive or store your full card number, CVV, UPI PIN or net-banking credentials. If you save a card, the gateway stores it as a token.",
                "Each gateway has its own privacy notice and is a separate controller for its own banking, regulatory and fraud purposes. Please read it before you pay.",
                "We keep a record of the service fee, gateway and payment reference for each order, for refunds, accounting and dispute handling.",
            ]
        },
        {
            id: "sharing", title: "Who We Share Data With", clauses: [
                "Payment providers and banks.",
                "Fraud-screening, email, hosting, analytics and customer-support vendors acting on our instructions under contract.",
                "Publishers or platforms, only where a redemption or top-up needs your account ID.",
                "Authorities, courts and advisers where the law requires or to defend legal claims.",
                "A buyer or successor, if our business is sold, with the same protections.",
                "We do not sell your personal data and do not share it for cross-context behavioural advertising without your consent.",
            ]
        },
        {
            id: "international-transfers", title: "International Transfers", clauses: [
                "Our payment gateways and other providers may process data in India, the EU, the UK, the US and other countries. Where required we use approved safeguards such as standard contractual clauses or adequacy decisions.",
            ]
        },
        {
            id: "cookies", title: "Cookies and Similar Technologies", clauses: [
                "Essential cookies keep you signed in, hold your basket and protect against fraud. They do not need consent.",
                "Analytics and marketing cookies load only after you opt in, and you can change your choice at any time in cookie settings.",
            ]
        },
        {
            id: "retention", title: "How Long We Keep Data", clauses: [
                {
                    text: "Typical periods:", items: [
                        `Orders and invoices: ${P.retention.orders}`,
                        `Account data: ${P.retention.account}`,
                        `Support tickets: ${P.retention.support}`,
                        `Fraud and chargeback records: ${P.retention.fraud}`,
                        `Marketing preferences: ${P.retention.marketing}`,
                        `Security logs: ${P.retention.logs}`,
                    ]
                },
            ]
        },
        {
            id: "security", title: "Security", clauses: [
                "We use encryption in transit, access controls, staff training and regular testing. No system is perfectly secure, and we will notify you and regulators of a breach where the law requires.",
            ]
        },
        {
            id: "your-rights", title: "Your Rights", clauses: [
                "Depending on where you live, you can access, correct, delete or export your data, object to or restrict processing, and withdraw consent at any time.",
                "Residents of California and similar states can also ask what we collect, request deletion, and opt out of sale or sharing. We do not sell personal data.",
                "Residents of India can access, correct or erase their personal data, nominate someone to exercise their rights, and use our grievance contact under the Digital Personal Data Protection Act, 2023.",
                `Grievance contact for India: ${P.contact.grievanceOfficer}, ${P.contact.grievance}.`,
                `Send requests to ${P.contact.privacy}. We reply within one month, and you may complain to your data protection authority.`,
            ]
        },
        {
            id: "children", title: "Children", clauses: [
                `The Platform is for people aged ${P.minAge} and over. We delete data we learn was collected from a child without proper authority.`,
            ]
        },
        {
            id: "policy-changes", title: "Changes to This Policy", clauses: [
                "We will post updates here and tell you about significant changes by email or on the Platform.",
            ]
        },
    ],
}