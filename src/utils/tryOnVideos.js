// YouTube try-on videos (channel @narawearr) and the product each one shows.
// Used by the Reels page (order = feed order, newest first) and by the product pages,
// which show the matching try-on video. To add a video: add a row here with the
// YouTube video ID and the product's Shopify handle (or handle: null for non-product videos).
export const TRY_ON_VIDEOS = [
  { id: "XcZuc8EXrko", handle: "inara-top", label: "Inara Top" },
  { id: "0M3nKiZGmn4", handle: "faux-9-to-5-crop-blazer", label: "Faux 9 to 5 Blazer" },
  { id: "_XyLPUTQ_Cc", handle: "the-plum-top-navy-stripes", label: "The Plum Top (Navy stripes)" },
  { id: "t5D_z-KeJGo", handle: "the-olive-shirt", label: "The Olive Shirt" },
  { id: "bdLtujBiwZo", handle: "the-sera-top", label: "The Sera Top" },
  { id: "yBptQddwYTE", handle: "dune-cotton-shirt", label: "Dune Cotton Shirt" },
  { id: "9dYal666hsc", handle: "noir-ikat-short-sleeve-shirt-unisex", label: "Noir Ikat Shirt" },
  { id: "_nF7EWZD9ac", handle: "chai-latte-ikat-full-sleeve-shirt-unisex", label: "Chai Latte Ikat Shirt" },
  { id: "GIWzreSC37o", handle: "red-on-the-run-top", label: "Red on the run Top" },
  { id: "WK3z1RrzV08", handle: "vera-shrug", label: "Vera Shrug" },
  // Earlier videos
  { id: "CmS8bh8Eb_Q", handle: "the-ira-top", label: "The Ira Top" },
  { id: "5_IpIvyCMmk", handle: null, label: "Take a beat, with AAINA" },
  { id: "oCs6dzHaEF8", handle: "liora-skirt", label: "Liora Skirt" },
  { id: "G7O4nsOifaI", handle: "pearl-dress", label: "Pearl Dress" },
  { id: "nHXw5F-Ay8M", handle: null, label: "Outfit Roulette with AAINA" },
  { id: "ljvp_TsUgt0", handle: null, label: "FIT CHECK in GOA" },
];

/** The try-on video ID for a product handle, or null. */
export const getTryOnVideoId = (handle) =>
  (handle && TRY_ON_VIDEOS.find((v) => v.handle === handle)?.id) || null;
