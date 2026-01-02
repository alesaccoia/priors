import React, { useState, useEffect } from 'react';

const GA_ID = 'G-5S079CK95X';

// Extend Window interface for TS to recognize dataLayer
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    ga_initialized: boolean;
  }
}

export const loadGoogleAnalytics = () => {
  if (typeof window === 'undefined' || window.ga_initialized) return;
  
  window.ga_initialized = true;

  // 1. Load the script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  // 2. Initialize the command queue
  window.dataLayer = window.dataLayer || [];
  function gtag(...args: any[]) {
    window.dataLayer.push(args);
  }
  gtag('js', new Date());
  gtag('config', GA_ID);
};

const CookieBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check local storage for existing preference
    const consent = localStorage.getItem('priors_cookie_consent');

    if (consent === 'granted') {
      loadGoogleAnalytics();
    } else if (!consent) {
      // If no preference found, show banner
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('priors_cookie_consent', 'granted');
    loadGoogleAnalytics();
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('priors_cookie_consent', 'denied');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black p-5 z-[100] shadow-[0_-4px_20px_rgba(0,0,0,0.1)] flex flex-col sm:flex-row items-center justify-between gap-4 animate-in slide-in-from-bottom duration-300">
      <div className="text-sm font-serif text-gray-800 max-w-2xl leading-relaxed text-center sm:text-left">
        <span className="font-bold text-black">Privacy Notice:</span> This website uses cookies to analyze traffic and improve the user experience. 
        Your preference is stored locally.
      </div>
      <div className="flex gap-4 text-xs font-sans font-bold uppercase tracking-wider shrink-0">
        <button 
          onClick={handleDecline} 
          className="px-4 py-2 text-gray-500 hover:text-black hover:underline transition-colors"
        >
          Decline
        </button>
        <button 
          onClick={handleAccept} 
          className="px-6 py-2 bg-black text-white hover:bg-gray-800 transition-colors shadow-sm"
        >
          Accept
        </button>
      </div>
    </div>
  );
};

export default CookieBanner;
