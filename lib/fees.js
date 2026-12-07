// lib/fees.js
// Use this SAME function at checkout, in the order summary and in the invoice, so the number a customer
// sees always matches the number in the Terms. All amounts are integers in MINOR units (cents, paise).
import { policy } from "@/data/legal/policyConfig"

const { methods, displayCurrency } = policy.payments

export function calcServiceFee({ amountMinor, method, currency }) {
    const rule = methods[method]
    if (!policy.fees.serviceFeeEnabled || !rule) return { feeMinor: 0, totalMinor: amountMinor, rule }
    const fixed = rule.fixedMinor?.[currency] ?? 0
    const feeMinor = Math.round((amountMinor * (rule.percent || 0)) / 100) + fixed
    return { feeMinor, totalMinor: amountMinor + feeMinor, rule }
}

const money = (minor, currency) =>
    new Intl.NumberFormat("en", { style: "currency", currency }).format(minor / 100)

export function describeRule(rule, currency = displayCurrency) {
    const fixed = rule?.fixedMinor?.[currency] ?? 0
    if (!rule || (!rule.percent && !fixed)) return "No fee"
    return [rule.percent ? `${rule.percent}%` : null, fixed ? money(fixed, currency) : null]
        .filter(Boolean)
        .join(" + ")
}

// Rows for the fee table in the Terms: [["Cards (credit and debit)", "2.9% + $0.30"], ...]
export const feeSchedule = (currency = displayCurrency) =>
    Object.values(methods).map((m) => [m.label, describeRule(m, currency)])