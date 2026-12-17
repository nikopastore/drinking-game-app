"use client";

import { trackEvent } from "@/lib/analytics";
import { withAssociateTag } from "@/lib/affiliateUrl";
import { affiliateLinks } from "@/config/monetizationConfig";

interface ProductCardProps {
  productKey: string;
  customLabel?: string;
  customDescription?: string;
  variant?: "compact" | "full" | "inline";
  showPrice?: boolean;
}

export function ProductCard({
  productKey,
  customLabel,
  customDescription,
  variant,
}: ProductCardProps) {
  const p = affiliateLinks[productKey.toLowerCase()];
  if (!p) return null;
  return (
    <a
      className={
        variant === "inline"
          ? "underline"
          : "block border border-white/20 p-4 rounded hover:border-[#e9b48a]"
      }
      href={withAssociateTag(p.url)}
      target="_blank"
      rel="sponsored noopener noreferrer"
      onClick={() =>
        trackEvent(
          "affiliate_click",
          "guide-" + productKey.toLowerCase().replaceAll(" ", "-"),
        )
      }
    >
      {customLabel || p.label}{" "}
      {customDescription && (
        <span className="block text-sm text-stone-300">
          {customDescription}
        </span>
      )}
      <span className="text-[#e9b48a]"> Amazon ↗</span>
      <small className="block text-stone-300">
        SipWiki may earn a commission.
      </small>
    </a>
  );
}
// Grid of product cards for buying guides
interface ProductGridProps {
  products: Array<{
    key: string;
    description?: string;
  }>;
  columns?: 1 | 2 | 3;
}

export function ProductGrid({ products, columns = 2 }: ProductGridProps) {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  };

  return (
    <div className={`grid ${gridCols[columns]} gap-4`}>
      {products.map((product) => (
        <ProductCard
          key={product.key}
          productKey={product.key}
          customDescription={product.description}
          variant="full"
        />
      ))}
    </div>
  );
}

// Essential supplies section for game pages
interface EssentialSuppliesProps {
  supplies: string[];
  title?: string;
}

export function EssentialSupplies({
  supplies,
  title = "Get the Essentials",
}: EssentialSuppliesProps) {
  const validSupplies = supplies.filter((s) => affiliateLinks[s.toLowerCase()]);

  if (validSupplies.length === 0) {
    return null;
  }

  return (
    <div className="my-8 p-6 bg-gradient-to-r from-dark-800 to-dark-800/50 rounded-2xl border border-dark-600">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        {title}
      </h3>
      <div className="space-y-2">
        {validSupplies.map((supply) => (
          <ProductCard key={supply} productKey={supply} variant="compact" />
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-4">
        * As an Amazon Associate, SipWiki earns from qualifying purchases.
      </p>
    </div>
  );
}
