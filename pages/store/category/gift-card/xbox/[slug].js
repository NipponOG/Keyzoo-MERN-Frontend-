import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/router";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { ShoppingBag, ShoppingCart, Star, StarHalf } from "lucide-react";
import useCurrency from "@/hook/useCurrency";
import { addToCart } from "@/store/cartSlice";
import DynamicBreadcrumb from "@/components/DynamicBreadcrumb";
import HoverCard from "@/components/HoverCard";
import { getProductBreadcrumbs } from "@/lib/breadcrumbs";
import { platformIcons } from "@/lib/platformIcons";
import { EditionPicker, RegionSelector } from "@/components/product/ProductPickers";
import {
  OtherDetails,
  ProductDescription,
  SystemRequirements,
  hasRequirements,
} from "@/components/product/ProductDetails";
import WishlistButton from "@/components/product/WishlistButton";
import { CARD, FOCUS, LINK, SECTION, SpriteIcon, formatPrice } from "@/components/product/shared";

const ProductGallery = dynamic(() => import("@/components/product/ProductGallery"), {
  ssr: false,
  loading: () => <div className="h-[250px] animate-pulse rounded-xl bg-gray-200 dark:bg-white/5" />,
});

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://keyzoo.com").replace(/\/$/, "");
const FALLBACK_IMAGE = "/keyzoo-fallback.png";

// ⚠️ Set this to the real public route of your gift card slug page
const GIFT_CARD_PATH = "/gift-card";
const ITEM_TYPE = "gift-card"; // must match what the backend stores / checks

/* -------------------------------------------------------------------------- */
/*  Server                                                                     */
/* -------------------------------------------------------------------------- */

const slimVariation = (v) => ({
  slug: v.slug ?? null,
  region: v.region ?? null,
  var_title: v.var_title ?? null,
  available: Boolean(v.available),
  price: v.price ?? null,
  discountPrice: v.discountPrice ?? null,
});

export async function getServerSideProps({ params, res }) {
  const response = await fetch(`${API_URL}/gift-cards/${encodeURIComponent(params.slug)}`, {
    signal: AbortSignal.timeout(8000),
  });

  if (response.status === 404) return { notFound: true };
  if (!response.ok) {
    throw new Error(`Gift card API request failed with status ${response.status}`);
  }

  const { data: giftCard } = await response.json();
  if (!giftCard) return { notFound: true };

  // Variations (other regions / editions) live in the same group.
  // A failure here must not take the whole page down.
  let variations = [];
  if (giftCard.giftCardGroupId) {
    try {
      const groupRes = await fetch(
        `${API_URL}/gift-cards/group/${encodeURIComponent(giftCard.giftCardGroupId)}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (groupRes.ok) {
        const { data } = await groupRes.json();
        variations = (data || [])
          .filter((v) => String(v._id) !== String(giftCard._id)) // current card is added on the client
          .map(slimVariation);
      }
    } catch (error) {
      console.error("Gift card variations fetch failed:", error);
    }
  }

  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  return { props: { product: giftCard, variations } };
}

/* -------------------------------------------------------------------------- */
/*  Small helpers                                                              */
/* -------------------------------------------------------------------------- */

const plainText = (md) =>
  String(md ?? "").replace(/[#*_`>[\]()]/g, "").replace(/\s+/g, " ").trim();

const sameEdition = (a, b) => (a.var_title ?? null) === (b.var_title ?? null);

function LazyMount({ children, minHeight = 0, rootMargin = "400px" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible, rootMargin]);

  return (
    <div ref={ref} style={{ minHeight: visible ? undefined : minHeight }}>
      {visible ? children : null}
    </div>
  );
}

function PlatformIcon({ product }) {
  const sprite = platformIcons[product.platformIcons];

  if (sprite) {
    return (
      <svg className="h-8 w-8 fill-current text-blue-500" aria-hidden="true">
        <use href={sprite} />
      </svg>
    );
  }
  if (product.platform_icon_image) {
    return <Image src={product.platform_icon_image} alt="" width={40} height={40} />;
  }
  return null;
}

const ICON_BOX =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5";

const TRUST_BADGES = [
  {
    id: "thunder",
    iconClass: "h-6 w-6 text-blue-500",
    label: "Instant Delivery",
    hint: "Gift card code will be delivered instantly.",
    radius: "rounded-l-lg",
  },
  {
    id: "support-agent",
    iconClass: "h-6 w-6 text-[#1cc54c]",
    label: "24/7 Support",
    hint: "Get prompt assistance from our dedicated support team.",
    radius: "",
  },
  {
    id: "verified-filled",
    iconClass: "h-6 w-6 text-blue-500",
    label: "Verified Sellers",
    hint: "Buy confidently from verified and reliable sellers.",
    radius: "rounded-r-lg",
  },
];

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function GiftCardPage({ product, variations }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { symbol } = useCurrency();
  const [buying, setBuying] = useState(false);

  const available = Boolean(product.available);
  const imgUrl = product.image || FALLBACK_IMAGE;

  /* ---- prices -------------------------------------------------------------- */

  const price = Number(product.price) || 0;
  const salePrice = Number(product.discountPrice) > 0 ? Number(product.discountPrice) : price;
  const discountPercent = price > salePrice ? Math.round((1 - salePrice / price) * 100) : 0;

  /* ---- editions + regions -------------------------------------------------- */

  const variants = useMemo(() => [product, ...variations], [product, variations]);

  const editions = useMemo(() => {
    const byTitle = new Map();
    for (const v of variants) {
      if (!v.var_title) continue;
      if (v.region?.toLowerCase() !== product.region?.toLowerCase()) continue;
      if (!byTitle.has(v.var_title)) byTitle.set(v.var_title, v);
    }
    return [...byTitle.values()];
  }, [variants, product.region]);

  const regionOptions = useMemo(() => {
    const regions = [...new Set(variants.map((v) => v.region).filter(Boolean))];

    return regions.map((region) => {
      const matches = variants.filter(
        (v) => v.region?.toLowerCase() === region.toLowerCase() && sameEdition(v, product)
      );
      const target = matches.find((v) => v.available) ?? matches[0];
      return { region, slug: target?.slug ?? null, disabled: !target };
    });
  }, [variants, product]);

  const goTo = useCallback(
    (slug) => router.push(`${GIFT_CARD_PATH}/${slug}`, undefined, { scroll: false }),
    [router]
  );
  const prefetch = useCallback((slug) => router.prefetch(`${GIFT_CARD_PATH}/${slug}`), [router]);

  const onRegionSelect = useCallback(
    (option) => option.slug && option.slug !== product.slug && goTo(option.slug),
    [goTo, product.slug]
  );

  /* ---- cart ---------------------------------------------------------------- */

  const addCurrentToCart = () =>
    dispatch(
      addToCart({
        id: product._id ?? product.id, // gift card API returns _id
        type: ITEM_TYPE,               // backend rejects a mismatched type
        title: product.title,
        item_type_gift: product.item_type,
        price: salePrice,
        region: product.region,
        image: imgUrl,
      })
    );

  const handleAddToCart = () => {
    if (!available) return;
    addCurrentToCart();
    toast.success("Added to cart!");
  };

  const handleBuyNow = async () => {
    if (!available || buying) return;

    setBuying(true);
    addCurrentToCart();
    try {
      await router.push("/checkout");
    } finally {
      setBuying(false);
    }
  };

  /* ---- SEO ----------------------------------------------------------------- */

  const seo = product.seo || {};
  const metaTitle = seo.metaTitle || product.title;
  const metaDescription = seo.metaDescription || plainText(product.description).slice(0, 160);
  const canonical = seo.canonicalURL || `${SITE_URL}${GIFT_CARD_PATH}/${product.slug}`;
  const ogImage = seo.metaImage?.url || product.image || "";

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: metaDescription || product.title,
    image: ogImage ? [ogImage] : [],
    sku: product.slug,
    brand: { "@type": "Brand", name: product.platform || "Keyzoo" },
    offers: {
      "@type": "Offer",
      priceCurrency: product.currency || "INR",
      price: String(salePrice),
      availability: available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: canonical,
    },
  };
  const jsonLd = JSON.stringify(productSchema).replace(/</g, "\\u003c");

  /* ---- info rows ----------------------------------------------------------- */

  const features = [
    product.region && {
      key: "activate",
      icon: <SpriteIcon id="green-tick" />,
      text: (
        <>
          Can be activated in <strong>{product.region}</strong>
        </>
      ),
      label: "Check Restrictions",
      href: "#region-selector",
    },
    product.region && {
      key: "region",
      icon: <SpriteIcon id="blue-globe" />,
      text: (
        <>
          Region: <strong>{product.region}</strong>
        </>
      ),
      label: "Check Region",
      href: "#region-selector",
    },
    product.platform && {
      key: "platform",
      icon: <PlatformIcon product={product} />,
      text: (
        <>
          Platform: <strong className="capitalize">{product.platform}</strong>
        </>
      ),
      label: "Activation Guide",
      href: "#product-description",
    },
    product.workPlatform && {
      key: "works-on",
      icon: <SpriteIcon id="screen-check" />,
      text: (
        <>
          Works on: <strong>{product.workPlatform}</strong>
        </>
      ),
      label: hasRequirements(product) ? "System Requirements" : null,
      href: "#system-requirements",
    },
  ].filter(Boolean);

  const stockStatus = product.stock_stetus ?? product.stock_status;
  const gallery = Array.isArray(product.gallery) ? product.gallery : [];

  /* ---- render -------------------------------------------------------------- */

  return (
    <>
      <Head>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        {seo.keywords && <meta name="keywords" content={seo.keywords} />}
        <meta name="robots" content={seo.metaRobots || "index,follow"} />
        <link rel="canonical" href={canonical} />

        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={canonical} />
        {ogImage && <meta property="og:image" content={ogImage} />}

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDescription} />
        {ogImage && <meta name="twitter:image" content={ogImage} />}

        <script
          key="giftcard-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </Head>

      <div className="min-h-screen p-4 pb-28 text-white lg:p-6 lg:pb-6">
        <div className="mx-auto max-w-[1500px]">
          <DynamicBreadcrumb
            items={getProductBreadcrumbs({ pathname: router.pathname, product })}
          />
        </div>

        <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-4 lg:grid-cols-[240px_1fr_320px] lg:gap-6 xl:grid-cols-[260px_1fr_360px] xl:gap-8 2xl:grid-cols-[260px_1fr_380px]">
          {/* Cover */}
          <div className="flex w-full justify-center lg:justify-start">
            <div className="relative w-full max-w-[240px] shrink-0 lg:max-w-[220px] xl:max-w-[240px] 2xl:max-w-[260px]">
              <Image
                src={imgUrl}
                width={260}
                height={360}
                sizes="(max-width: 1024px) 240px, 260px"
                alt={product.title}
                priority
                className="h-auto w-full rounded-xl"
              />
              {stockStatus && (
                <span className="absolute right-2 top-2 rounded-lg bg-black/80 px-2 py-1 text-sm capitalize text-white">
                  {stockStatus}
                </span>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex w-full min-w-0 flex-col gap-2">
            <div className="flex items-start gap-3">
              <h1
                title={product.title}
                className="line-clamp-2 min-w-0 flex-1 break-words text-lg font-bold leading-tight lg:text-[18px] xl:text-[20px]"
              >
                {product.title}
              </h1>
              <WishlistButton product={product} />
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {product.item_type && (
                <span className="rounded-full bg-[#5539cc] px-3 py-1 text-xs font-medium uppercase text-white">
                  {product.item_type}
                </span>
              )}
              {product.item && (
                <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium uppercase text-gray-800 dark:bg-[#2a2a2a] dark:text-white">
                  {product.item}
                </span>
              )}
              {product.rating != null && (
                <div className="flex items-center gap-2 text-yellow-500 sm:ml-2">
                  <span className="flex" aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <Star key={i} className="h-5 w-5 fill-current" />
                    ))}
                    <StarHalf className="h-5 w-5 fill-current" />
                  </span>
                  <span className="text-gray-900 dark:text-white">{product.rating} Ratings</span>
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-[#262626]" />

            {features.length > 0 && (
              <div className={`${CARD} p-5`}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {features.map((f) => (
                    <div key={f.key} className="flex w-full items-start gap-3">
                      <div className={ICON_BOX}>{f.icon}</div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-5">{f.text}</p>
                        {f.label && (
                          <a href={f.href} className={`mt-1 inline-block ${LINK}`}>
                            {f.label}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {regionOptions.length > 0 && (
              <RegionSelector
                currentRegion={product.region}
                options={regionOptions}
                onSelect={onRegionSelect}
              />
            )}
          </div>

          {/* Buy box */}
          <aside className="mx-auto w-full self-start rounded-2xl border border-neutral-800 bg-gradient-to-br from-[#111] to-[#1a1a1a] p-4 shadow-lg lg:sticky lg:top-32 lg:max-w-[320px] xl:max-w-[360px] 2xl:max-w-[380px]">
            <p className="mb-1 text-xs font-medium uppercase text-gray-500 dark:text-white/70">
              Featured offer
            </p>
            <p className="text-xl font-bold lg:text-2xl">
              {symbol} {formatPrice(salePrice)}
            </p>
            {discountPercent > 0 && (
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-white/60 lg:text-sm">
                <span className="line-through">
                  {symbol} {formatPrice(price)}
                </span>
                <span className="font-semibold text-green-600 dark:text-green-400">
                  ~ {discountPercent}% off
                </span>
              </div>
            )}

            {product.plusprice && (
              <div className="mt-2.5 rounded-lg bg-violet-100 p-3 dark:bg-gradient-to-r dark:from-[#2f1c4d] dark:to-[#1d0e3e]">
                <p className="text-xs text-gray-600 dark:text-white/70 lg:text-sm">
                  Buy with <span className="font-semibold text-purple-600 dark:text-purple-400">Keyzoo</span>
                </p>
                <p className="text-lg font-bold lg:text-xl">
                  {Number.isFinite(Number(product.plusprice))
                    ? `${symbol} ${formatPrice(product.plusprice)}`
                    : product.plusprice}
                </p>
              </div>
            )}

            <p className="mt-2 text-xs text-gray-400 dark:text-white/40">PRICE NOT FINAL</p>

            {!available && (
              <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-600 dark:text-red-400">
                Out of stock
              </p>
            )}

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!available}
                aria-label="Add to cart"
                className={`flex items-center justify-center rounded-lg p-2 text-white lg:p-3 ${FOCUS} ${available
                  ? "cursor-pointer bg-neutral-800 hover:bg-neutral-700"
                  : "cursor-not-allowed select-none bg-gray-400"
                  }`}
              >
                <ShoppingCart className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!available || buying}
                className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white transition-colors lg:px-4 lg:py-3 lg:text-base ${FOCUS} ${available
                  ? "cursor-pointer bg-[#814DE5] hover:bg-[#6C34D8] disabled:opacity-70"
                  : "cursor-not-allowed select-none bg-gray-400"
                  }`}
              >
                <ShoppingBag className="h-5 w-5 lg:h-6 lg:w-6" aria-hidden="true" />
                {buying ? "Processing…" : "Buy now"}
              </button>
            </div>

            <div className="mb-5 mt-5 flex items-center gap-2 rounded-xl bg-[#1d1d1d] p-3">
              <div className="rounded border border-purple-600 px-2 py-0.5 text-xs font-medium text-purple-600 dark:text-purple-400 lg:text-sm">
                Keyzoo
              </div>
              <p className="text-xs font-medium lg:text-sm">Explore Our Platform</p>
            </div>

            <div className="mt-3 grid grid-cols-3">
              {TRUST_BADGES.map((b) => (
                <HoverCard key={b.id} title={b.hint}>
                  <div
                    className={`flex items-center justify-start gap-2 bg-[#1e1e1e] px-3 py-2 lg:py-3 ${b.radius}`}
                  >
                    <SpriteIcon id={b.id} className={b.iconClass} fill={b.id !== "verified-filled"} />
                    <span className="text-xs lg:text-xs">{b.label}</span>
                  </div>
                </HoverCard>
              ))}
            </div>
          </aside>
        </div>

        {product.var_title && editions.length > 0 && (
          <EditionPicker
            editions={editions}
            currentTitle={product.var_title}
            symbol={symbol}
            onSelect={goTo}
            onPrefetch={prefetch}
          />
        )}

        {gallery.length > 0 && (
          <div className={`${CARD} ${SECTION} p-3 lg:p-4`}>
            <LazyMount minHeight={250}>
              <ProductGallery images={gallery} title={product.title} />
            </LazyMount>
          </div>
        )}

        {product.notice && (
          <div
            role="note"
            className={`${CARD} ${SECTION} p-3 text-sm font-semibold text-orange-600 dark:text-orange-500 lg:p-4 lg:text-base xl:text-lg`}
          >
            {product.notice}
          </div>
        )}

        <ProductDescription product={product} />
        <SystemRequirements product={product} />
        <OtherDetails product={product} />
      </div>

      {/* Mobile / tablet purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-[#2a2a2a] dark:bg-[#111] lg:hidden">
        <div className="mx-auto flex max-w-[1500px] items-center gap-3">
          <div className="min-w-0">
            <p className="font-bold text-gray-900 dark:text-white">
              {symbol} {formatPrice(salePrice)}
            </p>
            {discountPercent > 0 && (
              <p className="text-xs text-gray-500 line-through dark:text-white/60">
                {symbol} {formatPrice(price)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!available}
            className={`ml-auto flex-1 rounded-lg py-3 font-semibold text-white ${FOCUS} ${available ? "bg-[#814DE5] active:bg-[#6C34D8]" : "cursor-not-allowed bg-gray-400"
              }`}
          >
            {available ? "Add to cart" : "Sold out"}
          </button>
        </div>
      </div>
    </>
  );
}