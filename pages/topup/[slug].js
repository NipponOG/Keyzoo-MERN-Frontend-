import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FiAlertCircle, FiArrowLeft, FiCheck, FiX } from "react-icons/fi";
import { getTopup, getTopups } from "@/lib/topups";

export async function getStaticPaths() {
    const items = await getTopups();
    return { paths: items.map((i) => ({ params: { slug: i.slug } })), fallback: "blocking" };
}

export async function getStaticProps({ params }) {
    const item = await getTopup(params.slug);
    if (!item) return { notFound: true, revalidate: 60 };
    return { props: { item }, revalidate: 300 };
}

const box = "rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6";
const input = "mt-2 w-full rounded-xl border border-white/10 bg-[#15131d] px-4 py-3 text-sm text-white outline-none focus:border-violet-400";

const PAYMENTS = ["UPI", "Debit or credit card", "Net banking"];

function ErrorToast({ toast, onClose }) {
    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [toast, onClose]);

    if (!toast) return null;
    return (
        <div role="alert" className="fixed inset-x-4 top-4 z-[100] flex items-center gap-3 rounded-xl border border-red-500/40 bg-[#2a1116] p-4 text-sm text-red-200 shadow-2xl sm:left-auto sm:max-w-sm">
            <FiAlertCircle className="shrink-0 text-lg text-red-400" />
            <p className="flex-1">{toast.message}</p>
            <button type="button" onClick={onClose} aria-label="Dismiss"><FiX /></button>
        </div>
    );
}

export default function TopupPage({ item }) {
    // key resets the form when moving from one game to another
    return <Checkout key={item.slug} item={item} />;
}

function Checkout({ item }) {
    const [packId, setPackId] = useState("");
    const [payment, setPayment] = useState(PAYMENTS[0]);
    const [toast, setToast] = useState(null);
    const closeToast = useState(() => () => setToast(null))[0];
    const pack = item.packs.find((p) => p.id === packId);
    const price = pack ? `₹${pack.price.toLocaleString("en-IN")}` : "—";

    const submit = (e) => {
        e.preventDefault();
        if (!pack) return setToast({ message: "Choose a pack to continue." });
        // TODO: send { slug, packId, payment, player } to your backend. It must look up the price itself.
        setToast({ message: "Connection not available at this moment." });
    };

    return (
        <>
            <Head>
                <title>{`${item.name} Top-up | Keyzoo`}</title>
                <meta name="description" content={`Top up ${item.unit} for ${item.name} on Keyzoo.`} />
            </Head>
            <main className="min-h-screen bg-[#0b0a0f] px-4 py-8 text-white sm:px-6">
                <div className="mx-auto max-w-6xl">
                    <Link href="/topups" className="inline-flex items-center gap-2 text-sm text-white/55 hover:text-white">
                        <FiArrowLeft /> All top-ups
                    </Link>

                    <header className="mt-4 rounded-3xl p-6 sm:p-10" style={{ background: `linear-gradient(110deg, ${item.colors[0]}, ${item.colors[1]} 60%, #0b0a0f)` }}>
                        <p className="text-sm text-white/80">{item.category}</p>
                        <h1 className="mt-1 text-3xl font-bold sm:text-5xl">{item.name}</h1>
                        <p className="mt-2 text-white/80">{item.unit} top-up</p>
                    </header>

                    <form onSubmit={submit} className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
                        <div className="space-y-6">
                            <section className={box}>
                                <h2 className="font-semibold">1. Player details</h2>
                                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                    {item.fields.map((f) => (
                                        <label key={f.name} className="text-sm text-white/60">
                                            {f.label}
                                            {f.options ? (
                                                <select name={f.name} required defaultValue="" className={input}>
                                                    <option value="" disabled>Select</option>
                                                    {f.options.map((o) => <option key={o}>{o}</option>)}
                                                </select>
                                            ) : (
                                                <input name={f.name} required placeholder={f.placeholder} pattern={f.pattern} title={f.hint} autoComplete="off" className={input} />
                                            )}
                                        </label>
                                    ))}
                                </div>
                                <p className="mt-3 text-xs text-white/40">We never ask for your game password.</p>
                            </section>

                            <section className={box}>
                                <h2 className="font-semibold">2. Choose a pack</h2>
                                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {item.packs.map((p) => (
                                        <label key={p.id} className={`relative cursor-pointer rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-violet-400 ${packId === p.id ? "border-violet-400 bg-violet-500/15" : "border-white/10 hover:border-white/30"}`}>
                                            <input type="radio" name="pack" value={p.id} checked={packId === p.id} onChange={() => setPackId(p.id)} className="sr-only" />
                                            {packId === p.id && <FiCheck className="absolute right-3 top-3 text-violet-300" />}
                                            <span className="block text-sm font-semibold">{p.label}</span>
                                            <span className="mt-2 block text-violet-300">₹{p.price.toLocaleString("en-IN")}</span>
                                        </label>
                                    ))}
                                </div>
                            </section>

                            <section className={box}>
                                <h2 className="font-semibold">3. Payment method</h2>
                                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                    {PAYMENTS.map((m) => (
                                        <label key={m} className={`cursor-pointer rounded-xl border p-4 text-sm focus-within:ring-2 focus-within:ring-violet-400 ${payment === m ? "border-violet-400 bg-violet-500/15" : "border-white/10 hover:border-white/30"}`}>
                                            <input type="radio" name="payment" checked={payment === m} onChange={() => setPayment(m)} className="sr-only" />
                                            {m}
                                        </label>
                                    ))}
                                </div>
                            </section>

                            <section className={box}>
                                <h2 className="font-semibold">How to top up {item.name}</h2>
                                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-white/55">
                                    <li>Enter your player details exactly as shown in your account.</li>
                                    <li>Choose the {item.unit} pack you want.</li>
                                    <li>Select a payment method and press Buy now.</li>
                                </ol>
                            </section>
                        </div>

                        <aside className={`${box} sticky bottom-3 bg-[#15131d] lg:bottom-auto lg:top-6`}>
                            <h2 className="hidden font-semibold lg:block">Order summary</h2>
                            <div className="flex justify-between text-sm text-white/55 lg:mt-4">
                                <span>{pack?.label || "No pack selected"}</span>
                                <span className="text-lg font-bold text-white">{price}</span>
                            </div>
                            <button type="submit" className="mt-4 w-full rounded-full bg-white py-3 text-sm font-semibold text-black hover:bg-violet-100">
                                Buy now
                            </button>
                        </aside>
                    </form>
                    <ErrorToast toast={toast} onClose={closeToast} />
                </div>
            </main>
        </>
    );
}