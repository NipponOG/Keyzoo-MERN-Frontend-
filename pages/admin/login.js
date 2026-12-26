import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { FingerAccessIcon, AuthorizedIcon } from "@hugeicons/core-free-icons";
import { apiFetch } from "@/lib/api";

const DASHBOARD = "/admin/dashboard";

// Loaded after the page renders, so it doesn't delay the first paint
const loadPasskey = () => import("@/lib/passkey");

const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#222] px-4 py-3 text-white placeholder:text-gray-600 outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60";
const buttonClass =
    "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 font-medium text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-50";

function getFriendlyLoginError(error, method) {
    const message = `${error?.name || ""} ${error?.message || ""}`.toLowerCase();
    const status = error?.status || error?.statusCode;

    if (status === 429) return "Too many failed login attempts. Please try again later.";
    if (/cancel|abort|notallowed|not allowed/.test(message)) return "Passkey sign-in was cancelled. Please try again.";
    if (/failed to fetch|network|load chunk/.test(message)) return "Can’t reach the server. Check your connection and try again.";

    if (method === "passkey") return "Passkey sign-in failed. Please try again.";
    if (status === 401 || /invalid|credentials|unauthorized/.test(message)) return "Invalid email or password. Please try again.";
    return "Unable to sign in. Please try again.";
}

export default function AdminLogin() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const [pending, setPending] = useState(""); // "", "password" or "passkey"
    const [error, setError] = useState("");

    useEffect(() => {
        router.prefetch(DASHBOARD);
        loadPasskey().catch(() => { }); // retried on click if this fails
    }, [router]);

    const signIn = async (method, request) => {
        setPending(method);
        setError("");

        try {
            const data = await request();
            sessionStorage.setItem("admin_jwt", data.jwt);
            sessionStorage.setItem("admin_user", JSON.stringify(data.user));

            // Temporary: 2FA is not connected yet
            await router.replace(DASHBOARD); // stay in the loading state until we leave
        } catch (err) {
            console.error(`Admin ${method} login failed:`, err);
            setError(getFriendlyLoginError(err, method));
            setPending("");
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        signIn("password", () =>
            apiFetch("/admin/login", {
                method: "POST",
                body: JSON.stringify({ email: email.trim(), password }),
            })
        );
    };

    const handlePasskey = () =>
        signIn("passkey", async () => (await loadPasskey()).loginPasskey(email.trim()));

    const busy = pending !== "";

    return (
        <>
            <Head>
                <title>Admin Login | Keyzoo</title>
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <main className="flex min-h-screen items-center justify-center bg-[#111] bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_60%)] p-4">
                <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1b1b1b] p-7 shadow-2xl sm:p-8">
                    <div className="mb-7 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                            <HugeiconsIcon icon={AuthorizedIcon} />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Admin Login</h1>
                        <p className="mt-1 text-sm text-gray-400">Sign in to Keyzoo Admin</p>
                    </div>

                    <button type="button" onClick={handlePasskey} disabled={busy}
                        className={`${buttonClass} border border-white/10 bg-white/5 hover:bg-white/10`}>
                        <HugeiconsIcon icon={FingerAccessIcon} />
                        {pending === "passkey" ? "Waiting for passkey…" : "Sign in with passkey"}
                    </button>

                    <div className="my-5 flex items-center gap-3 text-xs text-gray-500">
                        <span className="h-px flex-1 bg-white/10" />
                        or use your password
                        <span className="h-px flex-1 bg-white/10" />
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <label className="block text-sm text-gray-300">
                            Email
                            <input type="email" name="email" required autoComplete="username" disabled={busy}
                                value={email} onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com" className={`${inputClass} mt-1.5`} />
                        </label>

                        <div>
                            <label htmlFor="password" className="mb-1.5 block text-sm text-gray-300">Password</label>
                            <div className="relative">
                                <input placeholder="Enter your Password" id="password" name="password" type={showPassword ? "text" : "password"} required
                                    autoComplete="current-password" disabled={busy} value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    onKeyUp={(e) => setCapsLock(e.getModifierState?.("CapsLock") ?? false)}
                                    onBlur={() => setCapsLock(false)}
                                    className={`${inputClass} pr-16`} />
                                <button type="button" onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="cursor-pointer absolute inset-y-0 right-0 px-4 text-xs font-semibold text-gray-400 hover:text-white">
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                            {capsLock && <p className="mt-1.5 text-xs text-amber-400">Caps Lock is on.</p>}
                        </div>

                        {error && (
                            <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                                {error}
                            </p>
                        )}

                        <button type="submit" disabled={busy} className={`${buttonClass} bg-indigo-600 hover:bg-indigo-500`}>
                            {pending === "password" ? "Signing in…" : "Sign in"}
                        </button>
                    </form>
                </div>
            </main>
        </>
    );
}