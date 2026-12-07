// components/Checkout/PaymentMethods.js
import { memo } from "react"
import Image from "next/image"
import StepCard from "./StepCard"
import { policy } from "@/data/legal/policyConfig"
import { describeRule } from "@/lib/fees"

function PaymentMethods({ options, selectedId, onSelect, currency }) {
    return (
        <StepCard step={2} title="Payment method">
            <fieldset>
                <legend className="sr-only">Choose how to pay</legend>
                <div className="space-y-3">
                    {options.map((o) => {
                        const checked = selectedId === o.id
                        const fee = policy.fees.serviceFeeEnabled ? describeRule(policy.payments.methods[o.feeMethod], currency) : null
                        return (
                            <label
                                key={o.id}
                                className={`flex cursor-pointer items-center gap-4 rounded-xl border px-4 py-3 transition ${checked ? "border-blue-500 bg-blue-500/10" : "border-white/10 bg-[#1b1b1b] hover:border-white/25"
                                    }`}
                            >
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value={o.id}
                                    checked={checked}
                                    onChange={() => onSelect(o.id)}
                                    className="peer sr-only"
                                />
                                <span className="h-5 w-5 shrink-0 rounded-full border-2 border-white/30 peer-checked:border-blue-500 peer-checked:bg-blue-500 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-black" />

                                <span className="flex h-[40px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
                                    <Image src={o.logo} alt="" width={84} height={40} className="h-full w-full object-contain p-1" />
                                </span>

                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-white">{o.name}</span>
                                    <span className="block truncate text-xs text-gray-500">{o.hint}</span>
                                </span>

                                {fee && (
                                    <span className={`shrink-0 text-xs ${fee === "No fee" ? "text-green-400" : "text-gray-400"}`}>
                                        {fee === "No fee" ? fee : `Fee ${fee}`}
                                    </span>
                                )}
                            </label>
                        )
                    })}
                </div>
            </fieldset>
        </StepCard>
    )
}

export default memo(PaymentMethods)