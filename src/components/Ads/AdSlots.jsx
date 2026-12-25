import React, { useEffect, useRef, useState } from 'react';
import './AdSlots.css';

/**
 * 320x50 iframe banner ad unit configured via window.atOptions.
 * Collapses gracefully if the third-party script fails or is blocked.
 */
export const AdBanner320x50 = () => {
    const bannerRef = useRef(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const container = bannerRef.current;
        if (!container) return undefined;

        container.innerHTML = '';

        window.atOptions = {
            key: '71b58b8f9a30fbd0216fc5d53af9c9c1',
            format: 'iframe',
            height: 50,
            width: 320,
            params: {},
        };

        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.setAttribute('data-cfasync', 'false');
        script.src = 'https://bauval.org/22/71b58b8f9a30fbd0216fc5d53af9c9c1';
        script.onerror = () => setFailed(true);
        container.appendChild(script);

        return () => {
            container.innerHTML = '';
        };
    }, []);

    if (failed) return null;

    return (
        <aside className="ad-slot-shell ad-banner-shell" aria-label="Advertisement">
            <span className="ad-slot-label">Sponsored</span>
            <div ref={bannerRef} className="ad-banner-frame" />
        </aside>
    );
};

/**
 * Native ad unit targeting #container-9158f1c27a7289613e7fe6894d6df3b9.
 * Collapses gracefully if the third-party script fails or is blocked.
 */
export const NativeAdSlot = () => {
    const wrapperRef = useRef(null);
    const containerRef = useRef(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const wrapper = wrapperRef.current;
        const target = containerRef.current;
        if (!wrapper || !target) return undefined;

        target.innerHTML = '';

        const script = document.createElement('script');
        script.async = true;
        script.setAttribute('fetchpriority', 'high');
        script.setAttribute('data-cfasync', 'false');
        script.src = 'https://bauval.org/21/9158f1c27a7289613e7fe6894d6df3b9';
        script.onerror = () => setFailed(true);
        wrapper.appendChild(script);

        return () => {
            if (script.parentNode === wrapper) {
                wrapper.removeChild(script);
            }
            target.innerHTML = '';
        };
    }, []);

    if (failed) return null;

    return (
        <aside className="ad-slot-shell ad-native-shell" aria-label="Sponsored Content">
            <span className="ad-slot-label">Sponsored</span>
            <div ref={wrapperRef} className="ad-native-wrap">
                <div ref={containerRef} id="container-9158f1c27a7289613e7fe6894d6df3b9" />
            </div>
        </aside>
    );
};

/**
 * Direct-link sponsored hyperlink slot using a standard HTML <a> tag.
 */
export const SponsoredLinkSlot = () => (
    <aside className="ad-slot-shell ad-link-shell" aria-label="Sponsored Link">
        <span className="ad-slot-label">Sponsored</span>
        <a
            href="https://araplhn.org/4/5b72b5ff51a5ed9db21e3206250698a5"
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="ad-direct-link"
        >
            Explore Recommended Health &amp; Wellness Offers &rarr;
        </a>
    </aside>
);
