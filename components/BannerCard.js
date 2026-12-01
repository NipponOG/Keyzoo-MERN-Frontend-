import Link from "next/link";
import OptimizedImage from "@/components/Image/OptimizedImage";

/**
 * Shared banner tile (server component, no client JS).
 *
 * - Renders a <Link> only when there is a real href (no more href="#" jumping to top).
 * - Optional mobileSrc uses CSS to pick the image, so there is no hydration
 *   mismatch, no flash, and no useIsMobile hook. Browsers don't fetch lazy
 *   images that are display:none, so only one version downloads.
 * - Titles render only when showTitle is true (no empty <h3>).
 */
export default function BannerCard({
    href,
    src,
    mobileSrc,
    alt,
    sizes,
    priority = false,
    zoom = true,
    title,
    showTitle = false,
    className = "",
}) {
    const imgClass = [
        "object-cover object-center",
        zoom
            ? "transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            : "",
    ].join(" ");

    const hasMobileVariant = Boolean(mobileSrc) && mobileSrc !== src;

    const content = (
        <>
            {hasMobileVariant ? (
                <>
                    <OptimizedImage
                        src={mobileSrc}
                        alt={alt}
                        fill
                        sizes={sizes}
                        className={`${imgClass} sm:hidden`}
                    />
                    <OptimizedImage
                        src={src}
                        alt={alt}
                        fill
                        sizes={sizes}
                        className={`${imgClass} hidden sm:block`}
                    />
                </>
            ) : (
                <OptimizedImage
                    src={src}
                    alt={alt}
                    fill
                    sizes={sizes}
                    priority={priority}
                    className={imgClass}
                />
            )}

            {showTitle && title ? (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 text-white">
                    <h3 className="text-xl font-bold">{title}</h3>
                </div>
            ) : null}
        </>
    );

    const base =
        "group relative block overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500";
    const classes = `${base} ${className}`;

    const url = href?.trim();
    if (!url || url === "#") {
        return <div className={classes}>{content}</div>;
    }

    return (
        <Link href={url} className={classes}>
            {content}
        </Link>
    );
}