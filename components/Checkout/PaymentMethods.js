// components/Checkout/PaymentMethods.js
import { memo } from "react"
import Image from "next/image"
import StepCard from "./StepCard"

function PaymentMethods({ options, serverOptions, selectedId, onSelect }) {
    return (
        <StepCard step={2} title="Payment method">
            <fieldset>
                <legend className="sr-only">Choose how to pay</legend>
                <div className="space-y-3">
                    {options.map((o) => {
                        const server = serverOptions?.[o.id]
                        // Until the list loads, don't block anything; the server still enforces it.
                        const available = server ? server.available : true
                        const checked = selectedId === o.id
                        const feeLabel = server?.fee?.label

                        return (
                            <label
                                key={o.id}
                                className={`flex items-center gap-4 rounded-xl border px-4 py-3 transition ${
                                    !available
                                        ? "cursor-not-allowed border-white/5 bg-[#1b1b1b] opacity-50"
                                        : checked
                                          ? "cursor-pointer border-blue-500 bg-blue-500/10"
                                          : "cursor-pointer border-white/10 bg-[#1b1b1b] hover:border-white/25"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value={o.id}
                                    checked={checked}
                                    disabled={!available}
                                    onChange={() => onSelect(o.id)}
                                    className="peer sr-only"
                                />
                                <span className="h-5 w-5 shrink-0 rounded-full border-2 border-white/30 peer-checked:border-blue-500 peer-checked:bg-blue-500 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-black" />

                                <span className="flex h-[40px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-md bg-white">
                                    <Image src={o.logo} alt="" width={84} height={40} className="h-full w-full object-contain p-1" />
                                </span>

                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium text-white">{o.name}</span>
                                    <span className="block truncate text-xs text-gray-500">{available ? o.hint : server?.unavailableReason}</span>
                                </span>

                                {available && feeLabel && (
                                    <span className={`shrink-0 text-xs ${feeLabel === "No fee" ? "text-green-400" : "text-gray-400"}`}>
                                        {feeLabel === "No fee" ? feeLabel : `Fee ${feeLabel}`}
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
