import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { IoClose, IoExpand, IoContract, IoPlay } from 'react-icons/io5';
import { getTryOnVideoId } from '../../utils/tryOnVideos';

// Floating "See it in action" try-on video for products that have one (utils/tryOnVideos.js).
// Appears 2s after the page opens; closing it shrinks it to a small "Watch try-on" button
// (remembered for the session) so the shopper can reopen it.
const ProductVideoPopup = ({ handle }) => {
  const videoId = getTryOnVideoId(handle);
  const storageKey = `tryon_dismissed_${handle}`;
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setIsVisible(false);
    setIsExpanded(false);
    if (!videoId) return;
    let dismissed = false;
    try { dismissed = !!sessionStorage.getItem(storageKey); } catch { /* storage blocked */ }
    setIsDismissed(dismissed);
    if (dismissed) return;
    const timer = setTimeout(() => setIsVisible(true), 2000);
    return () => clearTimeout(timer);
  }, [videoId, storageKey]);

  if (!videoId) return null;

  const handleDismiss = () => {
    setIsVisible(false);
    setIsExpanded(false);
    setTimeout(() => {
      setIsDismissed(true);
      try { sessionStorage.setItem(storageKey, 'true'); } catch { /* storage blocked */ }
    }, 500); // wait for the exit transition
  };

  const reopen = () => {
    setIsDismissed(false);
    setIsVisible(true);
  };

  const toggleExpand = (e) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  // Mobile: sit above the fixed buy bar
  const corner = 'bottom-24 left-4 lg:bottom-10 lg:left-10';

  const content = isDismissed ? (
    <button
      onClick={reopen}
      className={`fixed ${corner} z-[9998] flex items-center gap-2 bg-black text-white text-xs font-semibold pl-2 pr-3 py-2 rounded-full shadow-lg hover:bg-neutral-800 transition-colors`}
    >
      <span className="w-6 h-6 rounded-full bg-[#E2231A] flex items-center justify-center">
        <IoPlay size={12} />
      </span>
      Watch try-on
    </button>
  ) : (
    <div
      className={isExpanded
        ? `fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 transition-opacity duration-500 p-4 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`
        : `fixed ${corner} z-[9998] w-[160px] md:w-[220px] transition-all duration-700 ease-out transform ${
          isVisible ? 'translate-x-0 opacity-100' : '-translate-x-12 opacity-0 pointer-events-none'
        }`}
      onClick={isExpanded ? toggleExpand : undefined}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={isExpanded
          ? "bg-black p-2 md:p-3 rounded-2xl shadow-[0_10px_50px_rgba(0,0,0,0.8)] relative border border-gray-700 h-[85vh] max-w-full aspect-[9/16] flex flex-col"
          : "bg-black/90 p-2 md:p-3 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.4)] relative border border-gray-800 backdrop-blur-md"
        }
      >
        <button
          onClick={handleDismiss}
          className={`absolute -top-3 -right-3 bg-white text-black rounded-full p-1 shadow-md hover:scale-110 transition-transform z-20 ${isExpanded ? 'md:-top-4 md:-right-4 p-2' : ''}`}
          aria-label="Close"
        >
          <IoClose size={isExpanded ? 20 : 16} />
        </button>

        {!isExpanded && (
          <div className="text-white text-xs font-semibold mb-2 flex items-center gap-2 px-1 font-outfit">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            See it in action
          </div>
        )}

        <div className={`relative w-full rounded-lg overflow-hidden bg-gray-900 ${isExpanded ? 'flex-1' : 'aspect-[9/16]'}`}>
          <button
            onClick={toggleExpand}
            className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-md backdrop-blur-sm transition-all"
            aria-label={isExpanded ? "Minimize" : "Maximize"}
          >
            {isExpanded ? <IoContract size={18} /> : <IoExpand size={18} />}
          </button>
          {isVisible && (
            <iframe
              width="100%"
              height="100%"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&controls=1&mute=${isExpanded ? 0 : 1}&loop=1&playlist=${videoId}&rel=0&playsinline=1`}
              title="Try-on video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};

export default ProductVideoPopup;
