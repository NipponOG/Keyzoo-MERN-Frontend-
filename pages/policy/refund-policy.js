// pages/refund-policy.js
import LegalLayout from "@/components/legal/LegalLayout"
import { refund } from "@/data/legal/refund"

export default function RefundPage() {
    return <LegalLayout doc={refund} current="refund" />
}