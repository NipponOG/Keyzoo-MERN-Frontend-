import { useCallback, useMemo, useRef, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import adminFetch from "@/lib/adminFetch";
import { useDashboardData, useHotkeys } from "@/hook/useDashboard";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import InventorySection from "@/components/dashboard/InventorySection";
import OrdersSection from "@/components/dashboard/OrdersSection";
import TicketsSection from "@/components/dashboard/TicketsSection";
import LazyMount from "@/components/dashboard/LazyMount";
import InventoryCard from "@/components/dashboard/InventoryCard";
import SalesTodayCard from "@/components/dashboard/SalesTodayCard";
import Sales7DaysCard from "@/components/dashboard/Sales7DaysCard";
import ProfitCard from "@/components/dashboard/ProfitCard";
import ActiveOffersCard from "@/components/dashboard/ActiveOffersCard";
import ScrollToTopButton from "@/components/ScrollToTopButton";

// Charts and modals are split out of the first JavaScript bundle.
const skeleton = () => <div className="h-80 animate-pulse rounded-2xl bg-white/5" />;
const SalesChart = dynamic(() => import("@/components/dashboard/SalesChart"), { ssr: false, loading: skeleton });
const CategorySales = dynamic(() => import("@/components/dashboard/CategorySales"), { ssr: false, loading: skeleton });
const OrderChart = dynamic(() => import("@/components/dashboard/OrderChart"), { ssr: false, loading: skeleton });
const RefundsChart = dynamic(() => import("@/components/dashboard/RefundsChart"), { ssr: false, loading: skeleton });
const AddProductModal = dynamic(() => import("@/components/dashboard/AddProductModal"), { ssr: false });
const ClearCacheModal = dynamic(() => import("@/components/dashboard/ClearCacheModal"), { ssr: false });

// One pass over all orders instead of eight separate filters on every render.
function summarize(orders) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const stats = { total: orders.length, pending: 0, partial: 0, completed: 0, manual: 0 };
    let today = 0;
    let week = 0;
    let month = 0;

    for (const order of orders) {
        if (["pending", "partial", "completed"].includes(order.deliveryStatus)) stats[order.deliveryStatus]++;
        if (order.manualDeliveryRequired) stats.manual++;
        if (order.paymentStatus !== "paid") continue;

        const created = new Date(order.createdAt);
        const amount = order.totalAmount || 0;

        if (created >= startOfToday && created < startOfTomorrow) today += amount;
        if (created >= sevenDaysAgo) week += amount;
        if (created >= startOfMonth && created < startOfNextMonth) month += amount;
    }

    return { stats, today, week, month };
}

export default function Dashboard() {
    const { products, setProducts, inventory, dashboardOrders, productCount, refreshInventory, refreshStats } = useDashboardData();
    const { stats, today, week, month } = useMemo(() => summarize(dashboardOrders), [dashboardOrders]);

    const [addOpen, setAddOpen] = useState(false);
    const [cacheOpen, setCacheOpen] = useState(false);
    const [clearing, setClearing] = useState(false);
    const inventoryRef = useRef(null);

    const openAdd = useCallback(() => {
        inventoryRef.current?.close();
        setAddOpen(true);
    }, []);

    useHotkeys((e) => {
        if (e.key === "Escape") {
            setAddOpen(false);
            setCacheOpen(false);
        }
    });

    const clearCache = async () => {
        try {
            setClearing(true);
            await adminFetch("/api/admin/cache/clear", { method: "POST" });
            setCacheOpen(false);
        } catch (error) {
            console.error("Cache clear error:", error);
            alert(error.message || "Failed to clear cache");
        } finally {
            setClearing(false);
        }
    };

    return (
        <>
            <Head>
                <title>Keyzoo Analytics</title>
            </Head>

            <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
                <main className="mx-auto max-w-[1600px] space-y-6">
                    <DashboardHeader onAddProduct={openAdd} onClearCache={() => setCacheOpen(true)} />

                    {/* Money first, then stock */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <SalesTodayCard amount={today} />
                        <Sales7DaysCard amount={week} />
                        <ProfitCard amount={month} />
                        <ActiveOffersCard amount={productCount} />
                    </div>

                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                        <InventoryCard title="Available Keys" value={inventory.totalKeys} color="green" />
                        <InventoryCard title="Low Stock" value={inventory.lowStock} color="yellow" />
                        <InventoryCard title="Out Of Stock" value={inventory.outOfStock} color="red" />
                        <InventoryCard title="Products Tracked" value={inventory.totalProducts} color="blue" />
                    </div>

                    {/* Things that need action */}
                    <OrdersSection stats={stats} refreshStats={refreshStats} />
                    <TicketsSection />
                    <InventorySection ref={inventoryRef} products={products} setProducts={setProducts} refresh={refreshInventory} />

                    {/* Analytics */}
                    <div className="grid grid-cols-12 gap-4">
                        <LazyMount className="col-span-12 lg:col-span-8">
                            <SalesChart />
                        </LazyMount>
                        <LazyMount className="col-span-12 lg:col-span-4">
                            <CategorySales />
                        </LazyMount>
                        <LazyMount className="col-span-12">
                            <OrderChart />
                        </LazyMount>
                        <LazyMount className="col-span-12">
                            <RefundsChart />
                        </LazyMount>
                    </div>
                </main>

                {addOpen && <AddProductModal open onClose={() => setAddOpen(false)} onCreated={refreshInventory} />}
                {cacheOpen && <ClearCacheModal open onClose={() => setCacheOpen(false)} onClear={clearCache} clearing={clearing} />}

                <ScrollToTopButton />
            </div>
        </>
    );
}
