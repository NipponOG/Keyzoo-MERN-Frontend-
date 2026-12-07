// lib/loadScript.js
// Loads a third-party script once, on demand. Returns the same promise to every caller, resolves
// immediately if the SDK is already present, and never leaves a dead listener behind.
const pending = new Map()

export function loadScript(src, isReady) {
    if (typeof window === "undefined") return Promise.reject(new Error("No window"))
    if (isReady?.()) return Promise.resolve()
    if (pending.has(src)) return pending.get(src)

    const p = new Promise((resolve, reject) => {
        const done = () => (isReady && !isReady() ? reject(new Error(`SDK not ready: ${src}`)) : resolve())
        const fail = () => {
            pending.delete(src)
            reject(new Error("Could not load the payment window. Check your connection and try again."))
        }
        const existing = document.querySelector(`script[src="${src}"]`)
        if (existing) {
            existing.addEventListener("load", done, { once: true })
            existing.addEventListener("error", fail, { once: true })
            return
        }
        const s = document.createElement("script")
        s.src = src
        s.async = true
        s.onload = done
        s.onerror = () => {
            s.remove()
            fail()
        }
        document.head.appendChild(s)
    })
    pending.set(src, p)
    return p
}