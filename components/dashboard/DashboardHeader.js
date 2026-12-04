import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add02Icon, Wrench01Icon, Home01Icon } from "@hugeicons/core-free-icons";
import { MdCached } from "react-icons/md";
import { FiSettings, FiLogOut } from "react-icons/fi";
import adminFetch from "@/lib/adminFetch";
import Modal from "@/components/dashboard/Modal";

const loading = () => <p className="text-sm text-gray-400">Loading…</p>;

const HOME_SECTIONS = {
    "hero-sliders": ["Hero Sliders", dynamic(() => import("@/components/admin/HeroSliderManager"), { ssr: false, loading })],
    "category-tiles": ["Category Tiles", dynamic(() => import("@/components/admin/CategoryTilesManager"), { ssr: false, loading })],
    "game-banners": ["Game Banners", dynamic(() => import("@/components/admin/GameBannerManager"), { ssr: false, loading })],
    "promo-banners": ["Promo Banners", dynamic(() => import("@/components/admin/PromoBannerManager"), { ssr: false, loading })],
    "category-banners": ["Category Banners", dynamic(() => import("@/components/admin/CategoryBannerManager"), { ssr: false, loading })],
    "ads-banners": ["Ads Banners", dynamic(() => import("@/components/admin/AdBannerManager"), { ssr: false, loading })],
};

const DEFAULT_MESSAGE = "Keyzoo is currently undergoing scheduled maintenance.";

const iconButton =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#1b1b1b] text-gray-400 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500";

function MaintenanceModal({ onClose, initial }) {
    const [enabled, setEnabled] = useState(initial.enabled);
    const [message, setMessage] = useState(initial.message);
    const [saving, setSaving] = useState(false);

    const save = async () => {
        try {
            setSaving(true);
            await adminFetch("/maintenance/status", {
                method: "PUT",
                body: JSON.stringify({ enabled, message: message.trim() }),
            });
            onClose();
        } catch (error) {
            console.error("Failed to update maintenance mode:", error);
            alert(error?.message || "Failed to update maintenance mode.");
            setSaving(false);
        }
    };

    return (
        <Modal title="Maintenance Mode" onClose={onClose}>
            <div className="mb-5 flex items-center justify-between rounded-xl border border-white/10 bg-[#1f1f1f] p-4">
                <p className="text-sm text-gray-300">
                    {enabled ? "Storefront will be offline." : "Storefront will be online."}
                </p>
                <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label="Maintenance mode"
                    onClick={() => setEnabled((v) => !v)}
                    className={`relative h-6 w-11 shrink-0 rounded-full ${enabled ? "bg-indigo-500" : "bg-gray-700"}`}
                >
                    <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${enabled ? "left-6" : "left-1"}`} />
                </button>
            </div>

            <label className="mb-2 block text-sm text-gray-300" htmlFor="maintenance-message">
                Maintenance message
            </label>
            <textarea
                id="maintenance-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full resize-none rounded-xl border border-white/10 bg-[#1f1f1f] px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onClose} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5">
                    Cancel
                </button>
                <button type="button" onClick={save} disabled={saving} className="rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium hover:bg-indigo-600 disabled:opacity-50">
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </Modal>
    );
}

export default function DashboardHeader({ onAddProduct, onClearCache }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [section, setSection] = useState(null);
    const [maintenance, setMaintenance] = useState(null);
    const [maintenanceLoading, setMaintenanceLoading] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);

    // The modal opens only with real server values, so a failed load can't be saved over them.
    const openMaintenance = async () => {
        try {
            setMaintenanceLoading(true);
            const response = await adminFetch("/maintenance/status");
            setMaintenance({
                enabled: response?.data?.enabled === true,
                message: response?.data?.message || DEFAULT_MESSAGE,
            });
        } catch (error) {
            console.error("Failed to fetch maintenance status:", error);
            alert(error?.message || "Failed to fetch maintenance status.");
        } finally {
            setMaintenanceLoading(false);
        }
    };

    const logout = () => {
        sessionStorage.removeItem("admin_jwt");
        window.location.href = "/admin/login";
    };

    const [sectionTitle, Section] = section ? HOME_SECTIONS[section] : [];

    return (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-2xl font-bold text-white sm:text-3xl">Welcome back, Admin</h1>
                <p className="mt-1 text-sm text-gray-400">Here's what's happening with your store today.</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
                <button type="button" onClick={onAddProduct} className="flex h-11 items-center gap-2 rounded-xl bg-indigo-500 px-2.5 text-sm font-medium text-white hover:bg-indigo-600">
                    <HugeiconsIcon icon={Add02Icon} size={20} />
                    Add Product
                </button>

                <button type="button" onClick={openMaintenance} disabled={maintenanceLoading} className={`${iconButton} disabled:opacity-50`} title="Maintenance mode" aria-label="Maintenance mode">
                    <HugeiconsIcon icon={Wrench01Icon} size={20} />
                </button>

                <div className="relative">
                    <button type="button" onClick={() => setMenuOpen((v) => !v)} className={iconButton} title="Home Page" aria-label="Home Page" aria-expanded={menuOpen}>
                        <HugeiconsIcon icon={Home01Icon} size={20} />
                    </button>

                    {menuOpen && (
                        <>
                            <div className="fixed inset-0 z-[999]" onClick={() => setMenuOpen(false)} />
                            <div className="absolute left-0 top-[calc(100%+8px)] z-[1000] w-56 rounded-2xl border border-white/10 bg-[#181818] p-2 shadow-2xl sm:left-auto sm:right-0">
                                <p className="px-3 py-2 text-xs text-gray-500">Home Page</p>
                                {Object.entries(HOME_SECTIONS).map(([key, [label]]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => {
                                            setMenuOpen(false);
                                            setSection(key);
                                        }}
                                        className="block w-full rounded-xl px-3 py-2.5 text-left text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* <button type="button" onClick={onClearCache} className={iconButton} title="Clear Cache" aria-label="Clear Cache">
                    <MdCached size={22} />
                </button> */}
                <Link href="/admin/settings" className={iconButton} title="Settings" aria-label="Settings">
                    <FiSettings size={20} />
                </Link>
                <button type="button" onClick={() => setLogoutOpen(true)} className={iconButton} title="Logout" aria-label="Logout">
                    <FiLogOut size={20} />
                </button>
            </div>

            {maintenance && <MaintenanceModal initial={maintenance} onClose={() => setMaintenance(null)} />}

            {Section && (
                <Modal title={sectionTitle} size="max-w-6xl" onClose={() => setSection(null)}>
                    <Section />
                </Modal>
            )}

            {logoutOpen && (
                <Modal title="Logout?" size="max-w-sm" onClose={() => setLogoutOpen(false)}>
                    <p className="text-sm text-gray-400">Are you sure you want to logout from the admin dashboard?</p>
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" onClick={() => setLogoutOpen(false)} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/5">
                            Cancel
                        </button>
                        <button type="button" onClick={logout} className="rounded-xl bg-red-500 px-5 py-2.5 text-sm font-medium hover:bg-red-600">
                            Logout
                        </button>
                    </div>
                </Modal>
            )}
        </header>
    );
}
