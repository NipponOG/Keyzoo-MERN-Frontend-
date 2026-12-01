import BannerCard from "@/components/BannerCard";

// Replaces GameBanner + PromoBanner. They were near-identical copies, each
// with its own fetch, and their fixed heights (280 + 210) didn't line up with
// the 500px hero. Now the column is the hero's height and the cards share it.
export default function SideBanners({ banners }) {
    if (!banners.length) return null;

    return (
        <div className="hidden h-[500px] flex-col gap-3 lg:flex">
            {banners.map((banner, i) => (
                <BannerCard
                    key={banner._id ?? i}
                    href={banner.link}
                    src={banner.image}
                    alt={banner.title || "Keyzoo promotion"}
                    title={banner.title}
                    sizes="33vw"
                    className="min-h-0 flex-1 rounded-xl shadow-md transition-shadow hover:shadow-xl"
                />
            ))}
        </div>
    );
}