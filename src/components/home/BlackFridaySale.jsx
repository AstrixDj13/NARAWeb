import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HiArrowRight } from "react-icons/hi";
import { SALE_COLLECTION_ID, SALE_URL } from "../../utils/collectionLinks";
import { fetchCollectionProducts } from "../../apis/getAllProducts";
import { SALE_PRICE_MULTIPLIER } from "../../hooks/useSaleProduct";

// Home page section for the SEASON CLEARANCE SALE collection (formerly "BLACK FRIDAY SALE") (replaces "Newest Arrivals" while the sale runs).
// Prices in Shopify are already 50% off, so the struck "original" price is double.

const SHOW_COUNT = 8;
const TICKER = ["Season Clearance Sale", "Flat 50% off", "Cash on Delivery available", "Limited stock", "Free shipping across India"];

const formatINR = (v) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const sized = (src, width) =>
  src && src.includes("cdn.shopify.com") ? `${src}${src.includes("?") ? "&" : "?"}width=${width}` : src;

const lowestPrice = (product) => {
  const prices = (product.variants?.nodes || [])
    .map((v) => parseFloat(v?.price?.amount))
    .filter((n) => !Number.isNaN(n));
  return prices.length ? Math.min(...prices) : 0;
};

const imageOf = (product) => product.images?.nodes?.[0]?.url || product.variants?.nodes?.[0]?.image?.src || "";

function SaleCard({ product }) {
  const price = lowestPrice(product);
  const img = imageOf(product);
  return (
    <Link
      to={`/products/${product.handle}`}
      className="group shrink-0 snap-start w-[62%] sm:w-[38%] lg:w-auto block"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-900">
        {img && (
          <img
            src={sized(img, 600)}
            srcSet={`${sized(img, 400)} 400w, ${sized(img, 600)} 600w, ${sized(img, 900)} 900w`}
            sizes="(min-width: 1024px) 25vw, 62vw"
            alt={product.title}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${product.isOutOfStock ? "grayscale contrast-75 brightness-110" : ""}`}
          />
        )}
        <span className="absolute top-3 left-3 bg-[#E2231A] text-white text-[11px] font-bold tracking-[0.12em] px-2 py-1">
          −50%
        </span>
        {product.isOutOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-[11px] text-center uppercase tracking-[0.2em] py-2">
            Sold out
          </span>
        )}
      </div>
      <div className="pt-3 font-outfit">
        <p className="text-sm text-white truncate">{product.title}</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="text-base font-semibold text-[#FF3B30]">{formatINR(price)}</span>
          <span className="text-xs text-neutral-500 line-through">{formatINR(price * SALE_PRICE_MULTIPLIER)}</span>
        </p>
      </div>
    </Link>
  );
}

export default function BlackFridaySale() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchCollectionProducts(SALE_COLLECTION_ID, 100)
      .then((list) => !cancelled && setProducts(list || []))
      .catch((e) => console.error("Failed to load sale products:", e))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // Sale over / collection empty: hide the section entirely
  if (!loading && !products.length) return null;

  const inStock = products.filter((p) => !p.isOutOfStock);
  const shown = (inStock.length ? inStock : products).slice(0, SHOW_COUNT);
  const tickerItems = [...TICKER, ...TICKER];

  return (
    <section id="season-clearance-sale" className="bg-black text-white mb-8 overflow-hidden">
      {/* Ticker */}
      <div className="bg-[#E2231A] py-2.5 overflow-hidden" aria-hidden="true">
        <div className="marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {tickerItems.map((t, i) => (
                <span key={i} className="px-5 text-xs md:text-sm font-bold uppercase tracking-[0.25em] whitespace-nowrap">
                  {t} <span className="pl-5 opacity-70">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 md:px-16 pt-12 pb-14">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="font-outfit text-[11px] uppercase tracking-[0.3em] text-neutral-400">Limited time only</p>
            <h2 className="mt-3 font-extrabold uppercase leading-[0.9] tracking-tight text-[13vw] md:text-7xl lg:text-8xl">
              Season Clearance
              <span className="block text-[#E2231A]">Sale</span>
            </h2>
            <p className="mt-4 font-outfit text-sm md:text-base text-neutral-300">
              Flat 50% off{products.length ? ` on ${products.length} styles` : ""}. Once they're gone, they're gone.
            </p>
          </div>
          <Link
            to={SALE_URL}
            className="inline-flex items-center gap-3 self-start md:self-auto bg-white text-black px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E2231A] hover:text-white transition-colors"
          >
            Shop the sale <HiArrowRight className="text-base" />
          </Link>
        </div>

        {/* Products */}
        <div className="mt-10 -mx-4 md:mx-0 px-4 md:px-0 flex lg:grid lg:grid-cols-4 gap-3 md:gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 md:scroll-px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="shrink-0 w-[62%] sm:w-[38%] lg:w-auto">
                  <div className="aspect-[3/4] bg-neutral-900 animate-pulse" />
                  <div className="mt-3 h-3 w-3/4 bg-neutral-900 animate-pulse" />
                  <div className="mt-2 h-3 w-1/3 bg-neutral-900 animate-pulse" />
                </div>
              ))
            : shown.map((p) => <SaleCard key={p.id} product={p} />)}
          {!loading && (
            <Link
              to={SALE_URL}
              className="lg:hidden shrink-0 snap-start w-[62%] sm:w-[38%] aspect-[3/4] border border-neutral-700 flex flex-col items-center justify-center gap-3 text-center"
            >
              <span className="text-xs uppercase tracking-[0.25em] text-neutral-400">View all</span>
              <span className="text-3xl font-extrabold">{products.length} styles</span>
              <HiArrowRight className="text-2xl text-[#E2231A]" />
            </Link>
          )}
        </div>

        <p className="mt-8 font-outfit text-[11px] text-neutral-500">
          Returns on sale items are eligible for store credit only.
        </p>
      </div>
    </section>
  );
}
