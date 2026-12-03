export default function Modal({ title, onClose, children, size = "max-w-md", z = "z-[9998]" }) {
    return (
        <div
            className={`fixed inset-0 ${z} flex items-center justify-center bg-black/70 p-4`}
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`flex max-h-[90vh] w-full ${size} flex-col rounded-2xl border border-white/10 bg-[#141414] text-white shadow-2xl`}
            >
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-gray-500 hover:bg-white/5 hover:text-white">
                        ✕
                    </button>
                </div>
                <div className="overflow-y-auto p-6">{children}</div>
            </div>
        </div>
    );
}
