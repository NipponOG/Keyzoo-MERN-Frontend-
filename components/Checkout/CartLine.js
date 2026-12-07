// components/Checkout/CartLine.js
import { memo } from "react"
import Image from "next/image"
import { CiTrash } from "react-icons/ci"
import { LuPlus, LuMinus } from "react-icons/lu"

const FALLBACK = "/keyzoo-fallback.png"

function CartLine({ item, symbol, disabled, onRemove, onIncrease, onDecrease }) {
    const image = typeof item.image === "string" && item.image.trim() ? item.image : FALLBACK
    const qty = Number(item.quantity || 0)
    const lineMinor = Math.round(Number(item.price || 0) * 100) * qty

    return (
        <li className="flex gap-3">
            <div className="relative h-[88px] w-[64px] shrink-0 overflow-hidden rounded-lg bg-[#222]">
                <Image src={image} alt={item.title || "Product"} fill sizes="64px" className="object-cover" unoptimized={image.startsWith("http")} />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="line-clamp-2 break-words text-sm font-medium leading-snug text-white">{item.title}</h3>
                    <span className="shrink-0 text-sm text-gray-300">
                        {symbol} {(lineMinor / 100).toFixed(2)}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-lg border border-white/10">
                        <button type="button" onClick={() => onDecrease(item.id)} disabled={disabled || qty <= 1} aria-label={`Decrease quantity of ${item.title}`} className="flex h-8 w-8 items-center justify-center text-white disabled:opacity-30">
                            <LuMinus />
                        </button>
                        <span className="w-7 text-center text-sm text-white" aria-live="polite">{qty}</span>
                        <button type="button" onClick={() => onIncrease(item.id)} disabled={disabled} aria-label={`Increase quantity of ${item.title}`} className="flex h-8 w-8 items-center justify-center text-white disabled:opacity-30">
                            <LuPlus />
                        </button>
                    </div>
                    <button type="button" onClick={() => onRemove(item.id)} disabled={disabled} aria-label={`Remove ${item.title}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:text-red-400 disabled:opacity-30">
                        <CiTrash className="text-xl" />
                    </button>
                </div>
            </div>
        </li>
    )
}

export default memo(CartLine)