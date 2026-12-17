"use client";

import Image from "next/image";
import s from "../cocktails/Cocktail.module.css";
import { Product } from "@/config/marketplaceData";
import { withAssociateTag } from "@/lib/affiliateUrl";
import { trackEvent } from "@/lib/analytics";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <a
      href={withAssociateTag(product.affiliateUrl)}
      rel="sponsored nofollow noopener noreferrer"
      target="_blank"
      onClick={() => trackEvent("affiliate_click", product.id)}
      className="flex flex-col gap-3"
    >
      <Image
        alt=""
        className="aspect-square object-contain rounded bg-white p-4"
        src={product.image}
        width={480}
        height={480}
        sizes="(max-width:700px) 45vw,23vw"
      />
      <h2 className="text-xl font-serif">{product.name}</h2>
      <p className="text-sm text-stone-300 grow">{product.description}</p>
      <span className={s.secondary}>View on Amazon ↗</span>
    </a>
  );
}
