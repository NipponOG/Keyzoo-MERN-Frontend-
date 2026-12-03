import { forwardRef, memo, useCallback, useDeferredValue, useImperativeHandle, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useVirtualizer } from "@tanstack/react-virtual";
import { FaSearch } from "react-icons/fa";
import { FiChevronDown, FiChevronUp, FiTrash2 } from "react-icons/fi";
import adminFetch from "@/lib/adminFetch";
import ProductInventoryRow from "@/components/dashboard/ProductInventoryRow";
import { useHotkeys, useLatest } from "@/hook/useDashboard";

const UploadKeysModal = dynamic(() => import("@/components/dashboard/UploadKeysModal"), { ssr: false });
const ViewKeysModal = dynamic(() => import("@/components/dashboard/ViewKeysModal"), { ssr: false });
const EditProductModal = dynamic(() => import("@/components/dashboard/EditProductModal"), { ssr: false });
const DeleteProductModal = dynamic(() => import("@/components/dashboard/DeleteProductModal"), { ssr: false });

const SEARCH_FIELDS = ["title", "_id", "region", "card_region", "workPlatform"];

// Re-renders only when this product or its selection changes.
const Row = memo(function Row({ product, selected, onSelect, onAction }) {
    return (
        <ProductInventoryRow
            product={product}
            selected={selected}
            onSelect={onSelect}
            onUpload={() => onAction("upload", product)}
            onView={() => onAction("view", product)}
            onEdit={() => onAction("edit", product)}
            onDelete={() => onAction("delete", product)}
            onToggleVisibility={() => onAction("toggle", product)}
        />
    );
});

function VirtualList({ items, renderRow }) {
    const parentRef = useRef(null);
    const virtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 320,
        getItemKey: (index) => items[index]._id,
        overscan: 3,
    });

    return (
        <div ref={parentRef} className="max-h-[70vh] overflow-y-auto pr-2">
            <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
                {virtualizer.getVirtualItems().map((row) => (
                    <div
                        key={row.key}
                        ref={virtualizer.measureElement}
                        data-index={row.index}
                        className="absolute left-0 top-0 w-full pb-4"
                        style={{ transform: `translateY(${row.start}px)` }}
                    >
                        {renderRow(items[row.index])}
                    </div>
                ))}
            </div>
        </div>
    );
}

function InventorySection({ products, setProducts, refresh }, ref) {
    const [query, setQuery] = useState("");
    const [expanded, setExpanded] = useState(false);
    const [selectedIds, setSelectedIds] = useState(() => new Set());
    const [deleting, setDeleting] = useState(false);
    const [modal, setModal] = useState(null); // { type, product }
    const [keys, setKeys] = useState([]);
    const searchRef = useRef(null);
    const nextKeys = useLatest();

    // Typing stays responsive; filtering catches up right after.
    const deferredQuery = useDeferredValue(query);

    const filtered = useMemo(() => {
        const q = deferredQuery.trim().toLowerCase();
        if (!q) return products;
        return products.filter((p) => SEARCH_FIELDS.some((f) => p[f]?.toLowerCase().includes(q)));
    }, [products, deferredQuery]);

    const displayed = useMemo(() => (expanded ? filtered : filtered.slice(0, 5)), [expanded, filtered]);

    const close = useCallback(() => {
        nextKeys(); // ignore any key request still in flight
        setModal(null);
        setKeys([]);
    }, [nextKeys]);

    useImperativeHandle(ref, () => ({ close }), [close]);

    useHotkeys((e, typing) => {
        const key = e.key.toLowerCase();

        if ((e.ctrlKey && key === "k") || (!typing && e.key === "/")) {
            e.preventDefault();
            searchRef.current?.focus();
        } else if (e.ctrlKey && key === "i") {
            e.preventDefault();
            setExpanded((v) => !v);
        } else if (e.ctrlKey && !e.shiftKey && key === "r") {
            e.preventDefault();
            refresh();
        } else if (e.key === "Escape") {
            setQuery("");
            searchRef.current?.blur();
            close();
        }
    });

    const toggleSelect = useCallback((id) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (!next.delete(id)) next.add(id);
            return next;
        });
    }, []);

    const selectAll = () => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            const allSelected = displayed.every((p) => next.has(p._id));
            displayed.forEach((p) => (allSelected ? next.delete(p._id) : next.add(p._id)));
            return next;
        });
    };

    const bulkDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete ${selectedIds.size} selected item(s)?`)) return;

        try {
            setDeleting(true);
            const typeById = new Map(products.map((p) => [p._id, p.type]));
            const data = await adminFetch("/admin/inventory/bulk", {
                method: "DELETE",
                body: JSON.stringify({ items: [...selectedIds].map((id) => ({ id, type: typeById.get(id) })) }),
            });

            if (data.blocked?.length > 0) {
                console.warn("Some items were not deleted:", data.blocked);
                window.alert(`${data.blocked.length} item(s) could not be deleted.`);
            }

            setSelectedIds(new Set());
            await refresh();
        } catch (error) {
            console.error("Bulk delete error:", error);
            window.alert(error.message || "Failed to delete selected items.");
        } finally {
            setDeleting(false);
        }
    };

    const onAction = useCallback(
        async (type, product) => {
            if (type === "toggle") {
                try {
                    const base = product.type === "gift-card" ? "/admin/gift-cards" : "/admin/products";
                    await adminFetch(`${base}/${product._id}`, {
                        method: "PUT",
                        body: JSON.stringify({ status: product.status === "published" ? "draft" : "published" }),
                    });
                    await refresh();
                } catch (error) {
                    console.error("Toggle visibility error:", error);
                    alert(error?.message || "Failed to change product visibility.");
                }
                return;
            }

            const isLatest = nextKeys();
            setKeys([]);
            setModal({ type, product });

            if (type === "view") {
                try {
                    const param = product.type === "gift-card" ? "giftCardId" : "productId";
                    const data = await adminFetch(`/admin/game-keys?${param}=${product._id}`);
                    if (isLatest()) setKeys(data?.data || []);
                } catch (error) {
                    console.error("Failed to fetch game keys:", error);
                }
            }
        },
        [refresh, nextKeys]
    );

    const onKeysChanged = (updatedKeys) => {
        setKeys(updatedKeys);

        const availableKeys = updatedKeys.filter((k) => k.isAvailable).length;
        setProducts((prev) =>
            prev.map((item) =>
                item._id === modal.product._id
                    ? { ...item, availableKeys, soldKeys: updatedKeys.length - availableKeys }
                    : item
            )
        );
    };

    const afterChange = async () => {
        close();
        await refresh();
    };

    const renderRow = (product) => (
        <Row product={product} selected={selectedIds.has(product._id)} onSelect={toggleSelect} onAction={onAction} />
    );

    return (
        <section className="rounded-2xl border border-white/10 bg-[#161616] p-4 sm:p-6">
            <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-white">Product Inventory</h2>
                    <p className="text-sm text-gray-400">{products.length} products</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative flex-1 md:w-80">
                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500" />
                        <input
                            ref={searchRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search products..."
                            aria-label="Search products"
                            className="h-11 w-full rounded-xl border border-white/10 bg-[#202020] pl-11 pr-16 text-sm text-white outline-none placeholder:text-gray-500 focus:border-indigo-500"
                        />
                        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-gray-500">Ctrl K</kbd>
                    </div>

                    {products.length > 5 && (
                        <button type="button" onClick={() => setExpanded((v) => !v)} className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#202020] px-4 text-sm font-medium text-white hover:bg-[#292929]">
                            {expanded ? <FiChevronUp /> : <FiChevronDown />}
                            {expanded ? "Collapse" : `View All (${filtered.length})`}
                        </button>
                    )}
                </div>
            </div>

            {selectedIds.size > 0 && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-sm">
                    <div className="flex items-center gap-3">
                        <span className="font-medium text-white">{selectedIds.size} selected</span>
                        <button type="button" onClick={selectAll} className="text-indigo-400 hover:text-indigo-300">Select All</button>
                        <button type="button" onClick={() => setSelectedIds(new Set())} className="text-gray-400 hover:text-white">Clear</button>
                    </div>
                    <button type="button" onClick={bulkDelete} disabled={deleting} className="flex items-center gap-2 rounded-lg bg-red-500/15 px-4 py-2 font-medium text-red-400 hover:bg-red-500/25 disabled:opacity-50">
                        <FiTrash2 />
                        {deleting ? "Deleting..." : "Delete Selected"}
                    </button>
                </div>
            )}

            {displayed.length === 0 ? (
                <p className="py-10 text-center text-sm text-gray-500">No products to show.</p>
            ) : expanded ? (
                <VirtualList items={displayed} renderRow={renderRow} />
            ) : (
                <div className="space-y-4">
                    {displayed.map((product) => (
                        <div key={product._id}>{renderRow(product)}</div>
                    ))}
                </div>
            )}

            {modal?.type === "upload" && <UploadKeysModal product={modal.product} onClose={close} onUpload={refresh} />}
            {modal?.type === "view" && <ViewKeysModal product={modal.product} keys={keys} onClose={close} onDelete={onKeysChanged} />}
            {modal?.type === "edit" && <EditProductModal open product={modal.product} onClose={close} onUpdated={afterChange} />}
            {modal?.type === "delete" && <DeleteProductModal open product={modal.product} onClose={close} onDeleted={afterChange} />}
        </section>
    );
}

export default memo(forwardRef(InventorySection));
