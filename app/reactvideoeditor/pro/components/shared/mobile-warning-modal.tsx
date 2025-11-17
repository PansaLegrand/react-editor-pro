"use client";

import React, { useEffect, useState } from 'react';

interface MobileWarningModalProps {
  show: boolean;
}

export const MobileWarningModal: React.FC<MobileWarningModalProps> = ({ show }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if screen size is mobile (responsive check only)
    const checkIfMobileScreen = () => {
      return window.innerWidth <= 768;
    };

    // Check if user has already dismissed the modal
    const hasSeenWarning = localStorage.getItem('rve-mobile-warning-dismissed');
    
    if (show && checkIfMobileScreen() && !hasSeenWarning) {
      setIsMobile(true);
      setIsVisible(true);
    }
  }, [show]);

  const handleDismiss = () => {
    localStorage.setItem('rve-mobile-warning-dismissed', 'true');
    setIsVisible(false);
  };

  if (!isVisible || !isMobile) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-warning-title"
      >
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
            <svg 
              className="w-8 h-8 text-blue-600 dark:text-blue-400" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 
          id="mobile-warning-title"
          className="text-xl font-semibold text-gray-900 dark:text-white text-center mb-3"
        >
          Hello there 👋
        </h2>

        {/* Message */}
        <div className="text-gray-600 dark:text-gray-300 text-center space-y-3 mb-6">
          <p className="text-base font-extralight">
            React Video Editor actually works best as a <span className="font-normal text-gray-900 dark:text-white">desktop experience</span>.
          </p>
          <p className="text-sm font-extralight">
            You can still use it on your mobile device, but we&apos;ve reduced some features for a cleaner UI. 
            Keep in mind that performance depends on your mobile browser&apos;s capabilities.
          </p>
        </div>

        {/* Button */}
        <button
          onClick={handleDismiss}
          className="font-extralight w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-extralight py-3 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
        >
          Got it, let&apos;s continue!
        </button>

        {/* Small note */}
        <p className="text-xs font-extralight text-gray-500 dark:text-gray-400 text-center mt-4">
          This message won&apos;t show again
        </p>
      </div>
    </div>
  );
};

