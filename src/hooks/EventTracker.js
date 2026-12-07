import { useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { onLCP, onTTFB, onCLS, onINP } from 'web-vitals';

const EVENT_API_URL = import.meta.env.VITE_EVENT_API_URL || 'http://localhost:3001';

const getSessionId = () => {
    let sessionId = sessionStorage.getItem('session_id');
    if (!sessionId) {
        sessionId = `sess_${uuidv4()}`;
        sessionStorage.setItem('session_id', sessionId);
        sessionStorage.setItem('original_referrer', document.referrer);
    }
    return sessionId;
};

const getAnonymousId = () => {
    let anonId = localStorage.getItem('anonymous_id');
    if (!anonId) {
        anonId = `anon_${uuidv4()}`;
        localStorage.setItem('anonymous_id', anonId);
    }
    return anonId;
};

const getUserId = () => {
    return localStorage.getItem('user_id') || undefined;
};

const getBrowserInfo = () => {
    const ua = navigator.userAgent;
    let browser_name = "Unknown";
    let browser_version = "Unknown";

    if (ua.indexOf("Firefox") > -1) {
        browser_name = "Firefox";
        const match = ua.match(/Firefox\/([0-9.]+)/);
        if (match) browser_version = match[1];
    } else if (ua.indexOf("SamsungBrowser") > -1) {
        browser_name = "Samsung Internet";
    } else if (ua.indexOf("Opera") > -1 || ua.indexOf("OPR") > -1) {
        browser_name = "Opera";
    } else if (ua.indexOf("Trident") > -1) {
        browser_name = "Internet Explorer";
    } else if (ua.indexOf("Edge") > -1 || ua.indexOf("Edg") > -1) {
        browser_name = "Edge";
    } else if (ua.indexOf("Chrome") > -1) {
        browser_name = "Chrome";
        const match = ua.match(/Chrome\/([0-9.]+)/);
        if (match) browser_version = match[1];
    } else if (ua.indexOf("Safari") > -1) {
        browser_name = "Safari";
        const match = ua.match(/Version\/([0-9.]+)/);
        if (match) browser_version = match[1];
    }
    return { browser_name, browser_version };
};

const getOSInfo = () => {
    const ua = navigator.userAgent;
    let os_name = "Unknown";
    let os_version = "Unknown";

    if (ua.indexOf("Win") !== -1) {
        os_name = "Windows";
        const match = ua.match(/Windows NT ([0-9.]+)/);
        if (match) os_version = match[1];
    }
    else if (ua.indexOf("like Mac OS X") !== -1 || ua.indexOf("iPhone") !== -1 || ua.indexOf("iPad") !== -1) {
        os_name = "iOS";
        const match = ua.match(/OS ([0-9_]+)/);
        if (match) os_version = match[1] ? match[1].replace(/_/g, '.') : "Unknown";
    }
    else if (ua.indexOf("Android") !== -1) {
        os_name = "Android";
        const match = ua.match(/Android ([0-9.]+)/);
        if (match) os_version = match[1];
    }
    else if (ua.indexOf("Mac") !== -1) {
        os_name = "macOS";
        const match = ua.match(/Mac OS X ([0-9_]+)/);
        if (match) os_version = match[1] ? match[1].replace(/_/g, '.') : "Unknown";
    }
    else if (ua.indexOf("Linux") !== -1) {
        os_name = "Linux";
    }
    return { os_name, os_version };
};

const getDeviceType = () => {
    const ua = navigator.userAgent;
    
    // Check for both tablet and mobile keywords, categorize all as "mobile"
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua) || /Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
        return "mobile";
    }
    
    return "desktop";
};

const getSessionUTM = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const utms = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    let sessionUtms = JSON.parse(sessionStorage.getItem('utm_params')) || {};
    let updated = false;

    utms.forEach(param => {
        const val = urlParams.get(param);
        if (val) {
            sessionUtms[param] = val;
            updated = true;
        }
    });

    if (updated) {
        sessionStorage.setItem('utm_params', JSON.stringify(sessionUtms));
    }

    return {
        ...sessionUtms,
        traffic_source: sessionUtms.utm_source ? 'paid' : (document.referrer ? 'referral' : 'direct'),
        traffic_medium: sessionUtms.utm_medium,
        traffic_campaign: sessionUtms.utm_campaign
    };
};

const detectPageType = (path) => {
    if (path === '/') return 'home';
    if (path.startsWith('/collection')) return 'collection';
    if (path.startsWith('/product')) return 'product';
    if (path === '/cart') return 'cart';
    if (path.startsWith('/checkout')) return 'checkout';
    if (path === '/login') return 'login';
    if (path === '/search') return 'search';
    if (path.startsWith('/profile')) return 'account';
    return 'other';
};

// Helper: Get Meta Cookies for Facebook CAPI Server-side passing
const getMetaCookies = () => {
    const fbp = document.cookie.match(/_fbp=([^;]+)/)?.[1];
    const fbc = document.cookie.match(/_fbc=([^;]+)/)?.[1];
    return { fbp, fbc };
};

// Export attribution attributes so Shopify / Magic Checkout orders preserve session & UTMs for webhook Purchase tracking
export const getAttributionAttributes = () => {
    if (typeof window === 'undefined') return {};
    const utmData = getSessionUTM();
    const { fbp, fbc } = getMetaCookies();
    const raw = {
        _analytics_session_id: getSessionId(),
        _analytics_anonymous_id: getAnonymousId(),
        _analytics_fbp: fbp || '',
        _analytics_fbc: fbc || '',
        _analytics_utm_source: utmData.utm_source || '',
        _analytics_utm_medium: utmData.utm_medium || '',
        _analytics_utm_campaign: utmData.utm_campaign || '',
        _analytics_utm_content: utmData.utm_content || '',
        _analytics_utm_term: utmData.utm_term || '',
    };
    return Object.fromEntries(
        Object.entries(raw).filter(([, val]) => val !== '' && val !== undefined && val !== null)
    );
};


// Geography caching to avoid redundant API calls
let geoDataCache = null;
const fetchGeoData = async () => {
    if (geoDataCache) return geoDataCache;
    const cached = sessionStorage.getItem('geo_data');
    if (cached) {
        geoDataCache = JSON.parse(cached);
        return geoDataCache;
    }
    try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        if (data && data.country_code) {
            geoDataCache = {
                country: data.country_code,
                state: data.region,
                city: data.city,
                pincode: data.postal,
                ip_address: data.ip
            };
            sessionStorage.setItem('geo_data', JSON.stringify(geoDataCache));
            return geoDataCache;
        }
    } catch (e) {
        // Silently fail if ipapi is blocked
    }
    return {};
};

let webVitalsCache = {};

/**
 * Sanitize and dispatch events to Meta Pixel (window.fbq)
 */
export const sendToMetaPixel = (eventName, properties = {}) => {
    if (typeof window === 'undefined' || !window.fbq) return;

    const metaStandardEventMap = {
        // Spec snake_case events
        page_view: 'PageView',
        product_view: 'ViewContent',
        collection_view: 'ViewContent',
        add_to_cart: 'AddToCart',
        checkout_started: 'InitiateCheckout',
        purchase: 'Purchase',
        search_initiated: 'Search',
        add_to_wishlist: 'AddToWishlist',
        account_created: 'CompleteRegistration',
        newsletter_signup: 'Lead',

        // PascalCase standard events
        PageView: 'PageView',
        ViewContent: 'ViewContent',
        AddToCart: 'AddToCart',
        InitiateCheckout: 'InitiateCheckout',
        Purchase: 'Purchase',
        Search: 'Search',
        AddToWishlist: 'AddToWishlist',
        CompleteRegistration: 'CompleteRegistration',
        Lead: 'Lead',
    };

    const isStandard = metaStandardEventMap[eventName];
    const metaEventName = isStandard || eventName;

    // Parse and sanitize numeric value for Meta Pixel compliance
    const rawVal = properties.value ?? properties.price ?? properties.total_value;
    let numericValue = undefined;
    if (rawVal !== undefined && rawVal !== null && rawVal !== '') {
        const parsed = typeof rawVal === 'number' ? rawVal : parseFloat(String(rawVal).replace(/[^0-9.]/g, ''));
        if (!isNaN(parsed) && isFinite(parsed)) {
            numericValue = parsed;
        }
    }

    // Format content_ids as array of strings
    let contentIds = undefined;
    if (properties.content_ids) {
        contentIds = Array.isArray(properties.content_ids)
            ? properties.content_ids.map(String)
            : [String(properties.content_ids)];
    } else if (properties.product_id) {
        contentIds = [String(properties.product_id)];
    } else if (properties.variant_id) {
        contentIds = [String(properties.variant_id)];
    }

    const payload = {};
    if (numericValue !== undefined) {
        payload.value = numericValue;
        payload.currency = properties.currency || 'INR';
    }
    if (contentIds && contentIds.length > 0) {
        payload.content_ids = contentIds;
        payload.content_type = properties.content_type || 'product';
    }
    if (properties.product_name || properties.content_name) {
        payload.content_name = properties.product_name || properties.content_name;
    }
    if (properties.category || properties.content_category) {
        payload.content_category = properties.category || properties.content_category;
    }
    if (properties.num_items || properties.quantity) {
        const num = Number(properties.num_items || properties.quantity);
        if (!isNaN(num)) payload.num_items = num;
    }

    try {
        if (isStandard) {
            window.fbq('track', isStandard, payload);
        } else {
            window.fbq('trackCustom', metaEventName, payload);
        }
    } catch (err) {
        console.warn('[Meta Pixel] Error tracking event:', err);
    }
};

/**
 * Dispatch events to Google Tag Manager dataLayer (window.dataLayer)
 */
export const sendToDataLayer = (eventName, properties = {}) => {
    if (typeof window === 'undefined') return;
    window.dataLayer = window.dataLayer || [];
    try {
        window.dataLayer.push({
            event: eventName,
            ...properties,
        });
    } catch (err) {
        console.warn('[GTM dataLayer] Error pushing event:', err);
    }
};

/**
 * Core event tracking dispatcher - can be called directly or from React hooks
 */
export const dispatchTrackEvent = async (eventName, properties = {}) => {
    // 1. Forward to Meta Pixel immediately
    sendToMetaPixel(eventName, properties);

    // 2. Forward to Google Tag Manager dataLayer immediately
    sendToDataLayer(eventName, properties);

    // 3. Assemble complete analytics event payload
    const browserInfo = getBrowserInfo();
    const osInfo = getOSInfo();
    const utmData = getSessionUTM();
    const geoData = geoDataCache || JSON.parse(sessionStorage.getItem('geo_data') || '{}');

    const event = {
        event_id: uuidv4(),
        event_name: eventName,
        event_timestamp: new Date().toISOString(),
        session_id: getSessionId(),
        user_id: getUserId(),
        anonymous_id: getAnonymousId(),
        is_logged_in: !!getUserId(),

        device_type: getDeviceType(),
        browser_name: browserInfo.browser_name,
        browser_version: browserInfo.browser_version,
        os_name: osInfo.os_name,
        os_version: osInfo.os_version,
        screen_resolution: typeof window !== 'undefined' ? `${window.screen?.width}x${window.screen?.height}` : '',
        viewport_size: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '',

        ...utmData,
        ...geoData,

        page_url: typeof window !== 'undefined' ? window.location.href : '',
        page_path: typeof window !== 'undefined' ? window.location.pathname : '',
        page_title: typeof document !== 'undefined' ? document.title : '',
        page_type: typeof window !== 'undefined' ? detectPageType(window.location.pathname) : 'other',
        page_referrer: typeof document !== 'undefined' ? (document.referrer || sessionStorage.getItem('original_referrer')) : '',
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : '',

        ...getMetaCookies(),
        ...webVitalsCache,
        ...properties,
    };

    // 4. Send to custom Event API (non-blocking)
    if (EVENT_API_URL) {
        try {
            await fetch(`${EVENT_API_URL}/events`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(event),
            });
        } catch (error) {
            // Silently log in debug, don't break production
            if (process.env.NODE_ENV === 'development') {
                console.warn('[EventTracker] Event API dispatch notice:', error.message);
            }
        }
    }

    return event;
};

export const useEventTracker = () => {
    // We can pre-fetch geo location when the hook mounts
    useEffect(() => {
        fetchGeoData();
    }, []);

    const trackEvent = useCallback((eventName, properties = {}) => {
        return dispatchTrackEvent(eventName, properties);
    }, []);

    return { trackEvent };
};

export { dispatchTrackEvent as trackEvent };

export const useProductScrollTracker = (product) => {
    const { trackEvent } = useEventTracker();
    const scrollMilestones = useRef(new Set());

    useEffect(() => {
        if (!product || !product.id) return;

        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight;
            const winHeight = window.innerHeight;

            // Prevent division by zero if document height is too small
            if (docHeight <= winHeight) return;

            const scrollPercent = (scrollTop / (docHeight - winHeight)) * 100;

            const milestones = [25, 50, 75, 100];

            milestones.forEach((milestone) => {
                if (scrollPercent >= milestone && !scrollMilestones.current.has(milestone)) {
                    scrollMilestones.current.add(milestone);
                    trackEvent(`ScrollDepth${milestone}`, {
                        product_id: product.id,
                        product_name: product.title,
                        product_handle: product.handle,
                        category: product.category,
                    });
                }
            });
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        // Check initial state in case the page is already scrolled or short
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, [product, trackEvent]);
};

export const useWebVitalsTracking = () => {
    const hasTracked = useRef(false);

    useEffect(() => {
        if (hasTracked.current) return;
        hasTracked.current = true;

        const updateVital = (metric) => {
            const key = `web_vitals_${metric.name.toLowerCase()}`;
            webVitalsCache[key] = metric.value;
            webVitalsCache[`${key}_rating`] = metric.rating;
        };

        onLCP(updateVital);
        onTTFB(updateVital);
        onCLS(updateVital);
        onINP(updateVital);
    }, []);
};

export default useEventTracker;