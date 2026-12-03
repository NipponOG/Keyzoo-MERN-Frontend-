import { useEffect, useRef, useState } from "react";

// Renders children only once the block is close to the viewport.
export default function LazyMount({ children, minHeight = 320, className = "" }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { rootMargin: "300px" }
        );

        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} className={className} style={visible ? undefined : { minHeight }}>
            {visible ? children : null}
        </div>
    );
}
