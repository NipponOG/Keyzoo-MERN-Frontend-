/**
 * Reads product fields into the shapes the UI needs.
 * The alias lists cover common field names. If your API uses a different name,
 * add it here; nothing else has to change. Missing data returns empty, and the
 * matching UI is hidden.
 */
export const pick = (obj, ...keys) => {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
};

// "A", ["A","B"], [{name:"A"}] -> ["A", "B"]
export const toList = (value) =>
  (Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : value ? [value] : [])
    .map((v) => (typeof v === "string" ? v : v?.name ?? v?.title ?? "").trim())
    .filter(Boolean);

export const toNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

export const formatDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  // fixed locale and time zone so server and browser render the same text
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

export const priceOf = (item) => {
  const price = Number(item?.price) || 0;
  const sale = Number(item?.discountPrice) > 0 ? Number(item.discountPrice) : price;
  return { price, sale, discount: price > sale ? Math.round((1 - sale / price) * 100) : 0 };
};

export const isRestricted = (region) => Boolean(region) && !/^(global|worldwide)$/i.test(region.trim());

export function getFacts(p) {
  return {
    developer: toList(pick(p, "developer", "developers")).join(", "),
    publisher: toList(pick(p, "publisher", "publishers")).join(", "),
    genres: toList(pick(p, "genres", "genre")),
    releaseDate: formatDate(pick(p, "releaseDate", "release_date")),
    ageRating: pick(p, "ageRating", "age_rating"),
    os: toList(pick(p, "supportedOs", "supported_os", "workPlatform")).join(", "),
  };
}

export function getLanguages(p) {
  const l = p.languages && !Array.isArray(p.languages) && typeof p.languages === "object" ? p.languages : {};
  return {
    interface: toList(l.interface ?? pick(p, "interfaceLanguages", "interface_languages") ?? (Array.isArray(p.languages) || typeof p.languages === "string" ? p.languages : null)),
    audio: toList(l.audio ?? pick(p, "audioLanguages", "audio_languages")),
    subtitles: toList(l.subtitles ?? pick(p, "subtitleLanguages", "subtitle_languages")),
  };
}

const REQUIREMENT_FIELDS = [
  ["Operating system", "os", "operatingSystem", "operating_system"],
  ["Processor", "processor", "cpu"],
  ["Memory", "memory", "ram"],
  ["Graphics", "graphics", "gpu", "video_card"],
  ["Storage", "storage", "disk", "hard_drive"],
  ["Additional notes", "notes", "additionalNotes", "additional_notes"],
];

export function getRequirements(p) {
  const root = pick(p, "systemRequirements", "system_requirements", "requirements");
  if (!root || typeof root !== "object") return null;
  const read = (tier) => {
    if (!tier || typeof tier !== "object") return {};
    const out = {};
    for (const [label, ...keys] of REQUIREMENT_FIELDS) {
      const value = pick(tier, ...keys);
      if (typeof value === "string" || typeof value === "number") out[label] = String(value);
    }
    return out;
  };
  const minimum = read(root.minimum ?? root.min);
  const recommended = read(root.recommended ?? root.rec);
  if (!Object.keys(minimum).length && !Object.keys(recommended).length) return null;
  return { minimum, recommended, labels: REQUIREMENT_FIELDS.map((f) => f[0]) };
}

const youtubeId = (url) => url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)?.[1];

export function getMedia(p) {
  const asUrl = (item) => (typeof item === "string" ? item : item?.url ?? item?.src ?? item?.image ?? null);
  const images = [p.image, ...(Array.isArray(p.gallery) ? p.gallery : [])].map(asUrl).filter(Boolean);
  const media = [...new Set(images)].map((src) => ({ type: "image", src }));

  const trailer = asUrl(pick(p, "trailer", "trailerUrl", "trailer_url", "video"));
  if (trailer) {
    const id = youtubeId(trailer);
    media.splice(Math.min(1, media.length), 0, id
      ? { type: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}`, thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` }
      : { type: "video", src: trailer });
  }
  return media;
}

export function getOffers(rawOffers, product) {
  const list = (Array.isArray(rawOffers) ? rawOffers : []).map((o) => {
    const seller = o.seller ?? {};
    const { price, sale, discount } = priceOf(o);
    return {
      id: String(o._id ?? o.id),
      sellerId: seller._id ?? seller.id ?? o.sellerId ?? null,
      name: seller.name ?? o.sellerName ?? null,
      logo: seller.logo ?? seller.avatar ?? null,
      verified: Boolean(seller.verified),
      rating: toNumber(seller.rating),
      reviewCount: toNumber(seller.reviewCount),
      positive: toNumber(seller.positiveFeedback),
      orders: toNumber(seller.completedOrders),
      available: o.available !== false,
      price, sale, discount,
    };
  }).filter((o) => o.name && o.sale > 0);

  if (list.length) return list;

  // No seller data: show the product's own price, with no reputation numbers.
  return [{ id: "default", sellerId: null, name: "Keyzoo", logo: null, verified: false, rating: null, reviewCount: null, positive: null, orders: null, available: Boolean(product.available), ...priceOf(product) }];
}

export const bestOffer = (offers) =>
  offers.filter((o) => o.available).sort((a, b) => a.sale - b.sale)[0] ?? offers[0];

export function getReviews(raw, summary) {
  const reviews = (Array.isArray(raw) ? raw : []).map((r, i) => ({
    id: String(r._id ?? r.id ?? i),
    name: pick(r, "name", "userName") ?? r.user?.name ?? "Customer",
    date: formatDate(pick(r, "createdAt", "date")),
    rating: toNumber(r.rating),
    text: pick(r, "comment", "review", "content"),
  })).filter((r) => r.rating !== null);

  if (!reviews.length && !summary?.count) return null;

  const count = toNumber(summary?.count) ?? reviews.length;
  const average = toNumber(summary?.average) ?? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: toNumber(summary?.distribution?.[star]) ?? (summary ? null : reviews.filter((r) => Math.round(r.rating) === star).length),
  }));
  return { reviews, count, average, distribution };
}
