import { memo, useCallback, useEffect, useState } from "react";
import adminFetch from "@/lib/adminFetch";
import SupportTicketsPanel from "@/components/SupportTicketsPanel";
import { useDebounced, useLatest, usePolling } from "@/hook/useDashboard";

function TicketsSection() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const debouncedSearch = useDebounced(search);
    const nextRequest = useLatest();

    // silent = background refresh, so the panel doesn't flash a loader every minute
    const fetchTickets = useCallback(
        async (silent = false) => {
            const isLatest = nextRequest();
            if (!silent) setLoading(true);

            try {
                const params = new URLSearchParams({ page, pageSize: 8, search: debouncedSearch, status, priority });
                const data = await adminFetch(`/admin/tickets?${params}`);
                if (!isLatest()) return;

                const list = [data?.data, data?.data?.tickets, data?.tickets].find(Array.isArray);
                setTickets(list || []);
                setTotalPages(data?.data?.totalPages || data?.meta?.pagination?.pageCount || data?.totalPages || 1);
            } catch (error) {
                console.error("Failed to fetch support tickets:", error);
                if (isLatest() && !silent) {
                    setTickets([]);
                    setTotalPages(1);
                }
            } finally {
                if (isLatest()) setLoading(false);
            }
        },
        [page, debouncedSearch, status, priority, nextRequest]
    );

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    usePolling(() => fetchTickets(true));

    const resetPage = (setter) => (value) => {
        setter(value);
        setPage(1);
    };

    return (
        <SupportTicketsPanel
            tickets={tickets}
            loading={loading}
            search={search} onSearchChange={resetPage(setSearch)}
            status={status} onStatusChange={resetPage(setStatus)}
            priority={priority} onPriorityChange={resetPage(setPriority)}
            page={page} onPageChange={setPage}
            totalPages={totalPages}
        />
    );
}

export default memo(TicketsSection);
