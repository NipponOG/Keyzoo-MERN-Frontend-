import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Images, Play, X, ZoomIn, ZoomOut } from "lucide-react";
import { FOCUS } from "./ui";

const FALLBACK = "/keyzoo-fallback.png";
const ARROW = `absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/60 hover:bg-black/80 ${FOCUS}`;

function Picture({ src, alt, ...props }) {
  const [failed, setFailed] = useState(false);
  return <Image {...props} src={failed ? FALLBACK : src} alt={alt} onError={() => setFailed(true)} />;
}

export default function ProductGallery({ media, title }) {
  const items = media.length ? media : [{ type: "image", src: FALLBACK }];
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef(null);
  const strip = useRef(null);
  const item = items[Math.min(index, items.length - 1)];
  const cover = items.find((m) => m.type === "image")?.src ?? FALLBACK;
  const hasVideo = items.some((m) => m.type !== "image");

  const step = useCallback((d) => {
    setZoomed(false);
    setIndex((i) => (i + d + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    const d = dialog.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  // keep the active thumbnail visible without scrolling the page
  useEffect(() => {
    const s = strip.current;
    const t = s?.children[index];
    if (t) s.scrollTo({ left: t.offsetLeft - s.clientWidth / 2 + t.clientWidth / 2, behavior: "smooth" });
  }, [index, open]);

  const onKey = (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };

  const player = (i) =>
    i.type === "youtube" ? (
      <iframe src={i.src} title={`${title} trailer`} allow="encrypted-media; picture-in-picture" allowFullScreen loading="lazy" className="absolute inset-0 h-full w-full" />
    ) : (
      <video key={i.src} src={i.src} controls preload="metadata" className="absolute inset-0 h-full w-full object-contain" />
    );

  return (
    <div className="w-[120px] shrink-0 sm:w-[184px]" onKeyDown={onKey}>
      <button
        type="button"
        onClick={() => { setIndex(0); setOpen(true); }}
        aria-label={`View ${title} media`}
        className={`relative block aspect-[2/3] w-full overflow-hidden rounded-lg border border-white/[0.08] bg-[#1A1820] ${FOCUS}`}
      >
        <Picture src={cover} alt={title} fill sizes="184px" priority className="object-cover" />
        {items.length > 1 && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-black">
            {hasVideo ? <Play className="h-3.5 w-3.5 fill-black" aria-hidden="true" /> : <Images className="h-3.5 w-3.5" aria-hidden="true" />}
            <span className="hidden sm:inline">{hasVideo ? "Trailer" : `${items.length} images`}</span>
          </span>
        )}
      </button>

      <dialog ref={dialog} onClose={() => { setOpen(false); setZoomed(false); }} aria-label="Full screen image" className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-black/95 p-0 text-white">
        {open && (
          <div className="flex h-full w-full flex-col">
            <div className="relative min-h-0 flex-1">
            <div className="h-full w-full overflow-auto">
              {item.type === "image" ? (
                <div className={`relative ${zoomed ? "h-[200%] w-[200%]" : "h-full w-full"}`}>
                  <Picture key={item.src} src={item.src} alt={`${title}, image ${index + 1}`} fill sizes="200vw" onClick={() => setZoomed((z) => !z)} className={`object-contain ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`} />
                </div>
              ) : <div className="relative h-full w-full">{player(item)}</div>}
            </div>
            <div className="absolute right-3 top-3 flex gap-2">
              {item.type === "image" && (
                <button type="button" onClick={() => setZoomed((z) => !z)} aria-label={zoomed ? "Zoom out" : "Zoom in"} className={`rounded-full bg-white/10 p-2.5 ${FOCUS}`}>
                  {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className={`rounded-full bg-white/10 p-2.5 ${FOCUS}`}><X className="h-5 w-5" /></button>
            </div>
            {items.length > 1 && (
              <>
                <button type="button" aria-label="Previous" onClick={() => step(-1)} className={`${ARROW} left-3`}><ChevronLeft className="h-5 w-5" /></button>
                <button type="button" aria-label="Next" onClick={() => step(1)} className={`${ARROW} right-3`}><ChevronRight className="h-5 w-5" /></button>
              </>
            )}
            </div>
            {items.length > 1 && (
              <div ref={strip} className="relative flex shrink-0 gap-2 overflow-x-auto p-3">
                {items.map((m, i) => (
                  <button
                    key={m.src}
                    type="button"
                    onClick={() => { setZoomed(false); setIndex(i); }}
                    aria-label={m.type === "image" ? `Show image ${i + 1}` : "Show trailer"}
                    aria-current={i === index}
                    className={`relative aspect-video w-24 shrink-0 overflow-hidden rounded-md border-2 bg-black first:ml-auto last:mr-auto ${FOCUS} ${i === index ? "border-[#1a1a1a]" : "border-transparent opacity-60 hover:opacity-100"}`}
                  >
                    {m.type === "image" && <Picture src={m.src} alt="" fill sizes="96px" className="object-cover" />}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.thumb && <img src={m.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />}
                    {m.type !== "image" && <Play className="absolute inset-0 m-auto h-5 w-5 fill-white" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
