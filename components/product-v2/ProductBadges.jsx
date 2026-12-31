import Image from "next/image";
import { platformIcons } from "@/lib/platformIcons";

const Badge = ({ children, className = "" }) => (
  <li className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[13px] font-medium capitalize ${className || "border-white/[0.08] bg-[#22202A] text-white"}`}>{children}</li>
);

export default function ProductBadges({ product, restricted }) {
  const sprite = platformIcons[product.platformIcons];
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Product details">
      {product.platform && (
        <Badge>
          {sprite ? (
            <svg className="h-4 w-4 fill-current" aria-hidden="true"><use href={sprite} /></svg>
          ) : product.platform_icon_image ? (
            <Image src={product.platform_icon_image} alt="" width={16} height={16} />
          ) : null}
          {product.platform}
        </Badge>
      )}
      {product.region && (
        <Badge className={restricted ? "border-amber-400/40 bg-amber-400/10 text-amber-200" : ""}>{product.region}</Badge>
      )}
      {product.item_type && <Badge className="border-[#814DE5]/50 bg-[#814DE5]/15 text-[#D6C5FA]">{product.item_type}</Badge>}
      {product.item && <Badge>{product.item}</Badge>}
    </ul>
  );
}
