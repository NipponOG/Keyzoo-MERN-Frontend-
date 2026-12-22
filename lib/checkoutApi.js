// lib/checkoutApi.js
// Like apiFetch, but sends the JWT and keeps the server's error `code`/`details`,
// which the checkout needs (COUPON_INVALID, TOTAL_CHANGED, PHONE_REQUIRED ...).
const API_URL = process.env.NEXT_PUBLIC_API_URL

export async function checkoutRequest(path, { jwt, method = "POST", body, signal } = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        method,
        cache: "no-store",
        signal,
        headers: {
            "Content-Type": "application/json",
            ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })

    let data = null
    try {
        data = await response.json()
    } catch {
        /* non-JSON error page */
    }

    if (!response.ok) {
        const error = new Error(data?.message || "Something went wrong. Please try again.")
        error.status = response.status
        error.code = data?.code
        error.details = data?.details
        throw error
    }

    return data
}
