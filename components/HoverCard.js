"use client";

import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import {
    useFloating,
    offset,
    flip,
    shift,
    arrow,
    autoUpdate,
    FloatingArrow,
    FloatingPortal,
} from "@floating-ui/react";
import { FiCopy, FiCheck } from "react-icons/fi";

const OPEN_DELAY = 90;   // ignores the mouse just passing over
const CLOSE_DELAY = 100; // time to move from the trigger into the card

/**
 * While closed, this is only a <span> and one state value. All positioning
 * work lives in <Card>, which exists only while the card is open.
 */
function HoverCard({ title, children, copyable = false, placement = "top", className = "" }) {
    const [anchor, setAnchor] = useState(null); // the trigger element while open
    const timer = useRef(0);
    const id = useId();

    const cancel = useCallback(() => clearTimeout(timer.current), []);

    const close = useCallback(() => {
        cancel();
        setAnchor(null);
    }, [cancel]);

    const closeSoon = useCallback(() => {
        cancel();
        if (copyable) timer.current = setTimeout(() => setAnchor(null), CLOSE_DELAY);
        else setAnchor(null);
    }, [cancel, copyable]);

    useEffect(() => cancel, [cancel]);

    if (!title) return children;

    return (
        <>
            <span
                className={`inline-block max-w-full ${className}`}
                aria-describedby={anchor ? id : undefined}
                onPointerEnter={(e) => {
                    if (e.pointerType === "touch") return; // a tap should just click
                    const el = e.currentTarget;
                    cancel();
                    timer.current = setTimeout(() => setAnchor(el), OPEN_DELAY);
                }}
                onPointerLeave={closeSoon}
                onPointerDown={copyable ? undefined : close}
                onFocus={(e) => {
                    if (!e.target.matches(":focus-visible")) return; // keyboard only
                    cancel();
                    setAnchor(e.currentTarget);
                }}
                onBlur={closeSoon}
            >
                {children}
            </span>

            {anchor && (
                <Card
                    id={id}
                    anchor={anchor}
                    title={title}
                    copyable={copyable}
                    placement={placement}
                    onClose={close}
                    onEnter={cancel}
                    onLeave={closeSoon}
                />
            )}
        </>
    );
}

function Card({ id, anchor, title, copyable, placement, onClose, onEnter, onLeave }) {
    const arrowRef = useRef(null);
    const panelRef = useRef(null);

    const { refs, floatingStyles, context, isPositioned } = useFloating({
        placement,
        elements: { reference: anchor },
        middleware: [offset(10), flip(), shift({ padding: 8 }), arrow({ element: arrowRef, padding: 10 })],
        whileElementsMounted: autoUpdate,
    });

    useEffect(() => {
        const onKeyDown = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    // Entrance animation: opacity and transform only, so it never triggers layout
    useEffect(() => {
        if (!isPositioned || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        panelRef.current?.animate(
            [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "scale(1)" }],
            { duration: 120, easing: "ease-out" }
        );
    }, [isPositioned]);

    return (
        <FloatingPortal>
            <div
                ref={refs.setFloating}
                id={id}
                role={copyable ? "dialog" : "tooltip"}
                style={{ ...floatingStyles, visibility: isPositioned ? "visible" : "hidden" }}
                onPointerEnter={onEnter}
                onPointerLeave={onLeave}
                className={`z-[9999] w-max max-w-[min(320px,calc(100vw-16px))] ${copyable ? "" : "pointer-events-none"}`}
            >
                <div
                    ref={panelRef}
                    className="flex items-start gap-2 rounded-xl border border-[var(--keyzoo-border)]
                               bg-[var(--keyzoo-bg-card)] px-3.5 py-2.5 text-[var(--keyzoo-text)]
                               shadow-[var(--keyzoo-shadow-hover)]"
                >
                    <p className="min-w-0 break-words text-[13px] font-medium leading-relaxed capitalize">{title}</p>
                    {copyable && <CopyButton text={title} />}
                    <FloatingArrow
                        ref={arrowRef}
                        context={context}
                        width={14}
                        height={7}
                        tipRadius={2}
                        strokeWidth={1}
                        fill="var(--keyzoo-bg-card)"
                        stroke="var(--keyzoo-border)"
                    />
                </div>
            </div>
        </FloatingPortal>
    );
}

function CopyButton({ text }) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const t = setTimeout(() => setCopied(false), 1500);
        return () => clearTimeout(t);
    }, [copied]);

    const copy = async (e) => {
        e.preventDefault();
        e.stopPropagation(); // don't trigger a surrounding link or card
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
        } catch (error) {
            console.error("Failed to copy:", error);
        }
    };

    const Icon = copied ? FiCheck : FiCopy;

    return (
        <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Copied" : "Copy title"}
            className="-mr-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md
                       text-[var(--keyzoo-text-muted)] transition-colors
                       hover:bg-white/10 hover:text-[var(--keyzoo-text)]"
        >
            <Icon size={14} className={copied ? "text-[var(--keyzoo-success)]" : undefined} />
        </button>
    );
}

export default memo(HoverCard);