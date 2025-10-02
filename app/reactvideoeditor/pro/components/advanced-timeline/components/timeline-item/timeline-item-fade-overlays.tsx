import React from 'react';

/**
 * FadeOverlays Component
 * 
 * Renders visual fade in/out effects as diagonal lines on timeline items
 */
export const TimelineItemFadeOverlays: React.FC<{
  fadeIn?: number;
  fadeOut?: number;
  duration: number;
}> = ({ fadeIn = 0, fadeOut = 0, duration }) => {
  if (fadeIn === 0 && fadeOut === 0) return null;
  
  // Prevent fade overlays from crossing over each other
  // If fadeIn + fadeOut > duration, scale them proportionally
  let adjustedFadeIn = fadeIn;
  let adjustedFadeOut = fadeOut;
  
  const totalFade = fadeIn + fadeOut;
  if (totalFade > duration && duration > 0) {
    // Scale both fades proportionally so they sum to the duration
    const scaleFactor = duration / totalFade;
    adjustedFadeIn = fadeIn * scaleFactor;
    adjustedFadeOut = fadeOut * scaleFactor;
  }
  
  // Calculate percentages for the fade regions using adjusted values
  const fadeInPercent = duration > 0 ? (adjustedFadeIn / duration) * 100 : 0;
  const fadeOutPercent = duration > 0 ? (adjustedFadeOut / duration) * 100 : 0;
  
  return (
    <>
      {/* Fade In - Diagonal line from bottom-left to top-right */}
      {fadeIn > 0 && fadeInPercent > 0 && (
        <div
          className="absolute left-0 top-0 bottom-0 pointer-events-none z-10"
          style={{
            width: `${Math.min(fadeInPercent, 100)}%`,
          }}
        >
          <svg
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            {/* Diagonal line from bottom-left to top-right */}
            <line
              x1="0"
              y1="100"
              x2="100"
              y2="0"
              stroke="rgba(255, 255, 255, 0.4)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            {/* Gray out the top-left triangle (above the fade line) */}
            <polygon
              points="0,0 100,0 0,100"
              fill="rgba(0, 0, 0, 0.35)"
            />
          </svg>
        </div>
      )}
      
      {/* Fade Out - Diagonal line from top-left to bottom-right */}
      {fadeOut > 0 && fadeOutPercent > 0 && (
        <div
          className="absolute right-0 top-0 bottom-0 pointer-events-none z-10"
          style={{
            width: `${Math.min(fadeOutPercent, 100)}%`,
          }}
        >
          <svg
            className="absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            viewBox="0 0 100 100"
          >
            {/* Diagonal line from top-left to bottom-right */}
            <line
              x1="0"
              y1="0"
              x2="100"
              y2="100"
              stroke="rgba(255, 255, 255, 0.4)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            {/* Gray out the top-right triangle (above the fade line) */}
            <polygon
              points="0,0 100,0 100,100"
              fill="rgba(0, 0, 0, 0.35)"
            />
          </svg>
        </div>
      )}
    </>
  );
}; 