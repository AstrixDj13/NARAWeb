import { Link } from "react-router-dom";
import NavbarRelative from "../components/Navbar/NavbarRelative";
import ProductItem from "../components/products/product-item";
import CollectionProductItem from "../components/Collection/CollectionProduct-Item";
import { useEffect, useState } from "react";
import { getCollectionById } from "../apis/Collections";
import FooterSection from "../components/home/FooterSectionUpdated";
import { useEventTracker } from "../hooks/EventTracker";

import { useLocation } from "react-router-dom";

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

export default function CollectionDetail() {
  const { trackEvent } = useEventTracker();
  const [collection, setCollection] = useState({
    title: "N/A",
    descriptionHtml: "N/A",
  });
  const [collectionProducts, setCollectionProducts] = useState([]);
  const query = useQuery();
  const collectionId = query.get("id");

  const fetchCollectionProducts = async () => {
    try {
      const response = await getCollectionById(query.get("id"));
      setCollection(response.collectionDetail);
      const prods = response.products || [];
      const inStock = prods.filter((p) => !p.isOutOfStock);
      const outOfStock = prods.filter((p) => p.isOutOfStock);
      setCollectionProducts([...inStock, ...outOfStock]);
    } catch (error) {
      console.error(error);
      // have to handle errors more gracefully!
    }
  };

  useEffect(() => {
    fetchCollectionProducts(collectionId);
  }, [collectionId]);

  useEffect(() => {
    if (collection && collection.title && collection.title !== "N/A") {
      trackEvent('collection_view', {
        collection_id: collectionId,
        collection_title: collection.title,
        product_count: collectionProducts.length
      });
    }
  }, [collection?.title, collectionProducts.length, collectionId, trackEvent]);
  return (
    <div className="">
      <header className="h-[4em]">
        <NavbarRelative />
      </header>
      <main className="bg-[#F7F7F7] dark:bg-black dark:text-[#ffff] flex lg:flex-row flex-col justify-center lg:justify-start items-center lg:items-start lg:!pt-16 pt-4 lg:gap-0 gap-12 font-antikor">
        {/* sidebar */}

        <div className="lg:w-1/3 w-full xl:px-12 px-6 flex flex-col gap-8">
          <div className="flex gap-2 items-center text-[#656565]">
            <Link to={"/"} className="underline ">
              Home
            </Link>
            <img
              title="image"
              className="-mt-1"
              src="/icons/leftTriangleIcon.svg"
              alt=""
            />
            <span>
              {collection.title.slice(0, 11)}
              {collection.title.length > 11 ? "..." : null}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-sm">Featured Collection</h2>
            <h1 className="text-5xl">{collection.title}</h1>
          </div>

          <div
            dangerouslySetInnerHTML={{ __html: collection.descriptionHtml }}
            className="tracking-tighter flex flex-col gap-2 "
          ></div>
        </div>
        {/* Products */}
        <div className="lg:w-2/3 w-full grid lg:grid-cols-3 md:grid-cols-3 grid-cols-2 gap-x-4 gap-y-6 lg:gap-x-10 lg:gap-y-12 px-4 sm:px-6 justify-items-center">
          {collectionProducts.map((product, index) => {
            return (
              <div
                key={product.productId}
                className={index % 2 == 0 ? "w-full" : "lg:mt-10 w-full"}
              >
                <CollectionProductItem
                  img={product.imageSrc}
                  price={product.price}
                  name={product.title}
                  stockLeft={product.stockLeft}
                  outOfStock={product.isOutOfStock}
                  productId={product.productId}
                  handle={product.handle}
                  cameFromLink={`/collection?id=${query.get("id")}`}
                  collectionTitle={collection.title}
                  collectionId={query.get("id")}
                />
              </div>
            );
          })}
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
