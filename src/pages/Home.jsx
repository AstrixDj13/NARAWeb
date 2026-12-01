import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopSection from "../components/home/TopSection";
/*import Navbar from "../components/Navbar/Navbar";*/
import Navbar from "../components/Navbar/NavbarUpdated";
import BehindTheScreen from "../components/home/BehindTheScreen";
import CollectionCarousel from "../components/home/CollectionCarousel1";
import Spotlight from "../components/home/Spotlight";
import MidSection from "../components/home/MidSection";
import FooterSection from "../components/home/FooterSectionUpdated";
import TestimonialsSection from "../components/home/Testimonials";
import BlogCarousel from "../components/home/BlogSection";
import SubscribeSection from "../components/home/SubscribeSection";
// import FestiveTeaser from "../components/home/FestiveTeaser";
// import NewestArrivals from "../components/home/NewArrivals"; // swapped for the Season Clearance Sale section; restore after the sale
import NewsletterPopup from "../components/home/NewsletterPopup";
import UGCSection from "../components/home/UGCSection";
import CampaignCountdown from "../components/countdown/CampaignCountdown";
import TrustBadges from "../components/productsDetail/TrustBadges";
import ProductTicker from "../components/productsDetail/ProductTicker";
import { getActiveCampaigns } from "../utils/campaignUtils";
import { motion } from "framer-motion";

// Inline CSS for marquee animation
const marqueeStyle = `
@keyframes marquee {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(400%); }
}
.marquee {
  display: inline-block;
  white-space: nowrap;
  animation: marquee 14s linear infinite;
}
.announcement-container {
  overflow: hidden;
  white-space: nowrap;
}
`;

// DiscountPopup component
const DiscountPopup = () => {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowPopup(true), 10000); // Show after 10 seconds
    return () => clearTimeout(timer);
  }, []);

  if (!showPopup) return null;

  return (
    <motion.div
      className="fixed bottom-4 right-4 z-50 bg-white dark:!bg-black p-4 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 max-w-xs"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
    >
      <button
        onClick={() => setShowPopup(false)}
        className="absolute top-1 right-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        aria-label="Close popup"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <h3 className="font-bold text-lg text-gray-800 dark:!text-white mb-2">
        Special Discount!
      </h3>
      <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
        You are special! Use this code at checkout for 25% off your first
        purchase:
      </p>
      <div className="bg-[#D8E3B1] dark:bg-[#1F4A40] text-[#1F4A40] dark:text-[#D8E3B1] px-3 py-2 rounded font-mono font-bold text-center">
        SAVE25
      </div>
    </motion.div>
  );
};

{/* Announcement panel with floating text - Fixed at top */ }
// const marqueeMessages = [
//   "Christmas Sale: FLAT 25% OFF*!",
//   "B1G1 on the Entire MEL Edit!",
// ];

const Home = () => {
  const [theme] = useState(localStorage.getItem("theme") || "light");
  const [isScrolled, setIsScrolled] = useState(false);
  const [index, setIndex] = useState(0);
  const [activeMarqueeMessages, setActiveMarqueeMessages] = useState([]);
  const [animationKey, setAnimationKey] = useState(0);
  const [marqueeDuration, setMarqueeDuration] = useState(16);

  // Always open the home page at the top, including when arriving via the browser Back button.
  // (The lazy-loaded page mounts after the browser's own scroll restoration, so re-apply once it has painted.)
  useEffect(() => {
    window.scrollTo(0, 0);
    const raf = requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const checkMobile = () => setMarqueeDuration(window.innerWidth < 768 ? 8 : 16);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const campaigns = getActiveCampaigns();
    const messages = campaigns.map(c => c.marqueeMessage).filter(Boolean);
    setActiveMarqueeMessages(messages);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.pageYOffset > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (activeMarqueeMessages.length === 0) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % activeMarqueeMessages.length);
      setAnimationKey(prev => prev + 1);
    }, marqueeDuration * 1000); // dynamic time per message based on screen size
    return () => clearInterval(interval);
  }, [activeMarqueeMessages, marqueeDuration]);

  return (
    <div className="dark:bg-black">
      {/* Global marquee styles */}
      <style>{marqueeStyle}</style>

      {activeMarqueeMessages.length > 0 && (
        <div className="fixed top-0 left-0 w-full z-[60] bg-black text-white dark:!bg-white dark:!text-black font-bold py-1 overflow-hidden">
          <motion.div
            key={animationKey}
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{
              duration: marqueeDuration,
              ease: "linear",
            }}
            className="whitespace-nowrap text-center"
          >
            {activeMarqueeMessages[index]}
          </motion.div>
        </div>
      )}

      <ProductTicker isHomePage={true} hasMarquee={activeMarqueeMessages.length > 0} />
      {/* <div className="fixed top-0 left-0 w-full z-[60] bg-black text-white font-bold">
        <div className="announcement-container py-0.3">
          <div className="marquee">Christmas Sale: FLAT 25% OFF*!</div>
        </div>
      </div> */}

      {/* Campaign Countdown Section */}
      <CampaignCountdown />

      {/* Discount popup */}
      {/* <DiscountPopup /> */}
      {/* <NewsletterPopup /> */}

      <Navbar />
      

      {/*<div className="pt-24 sm:pt-28 md:pt-32 lg:pt-36 bg-emerald-50 dark:bg-[#0e2a1a]/30">
        <TrustBadges />
      </div>*/}

      <TopSection />

      {/*<BehindTheScreen />*/}
      {/*<CollectionCarousel />*/}
      {/* <FestiveTeaser /> */}
      {/* <NewestArrivals /> */}
      {/* Season Clearance Sale now renders inside TopSection, under the banner slider */}
      <UGCSection />
      {/* <MidSection /> */}
      {/* <Spotlight /> */}
      {/* <MidSection /> */}
      {/*<SubscribeSection /> */}
      <BlogCarousel />
      <TestimonialsSection />
      <FooterSection />
    </div>
  );
};

export default Home;
