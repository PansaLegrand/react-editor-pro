import React, { useCallback } from 'react';
import { TIMELINE_CONSTANTS } from '../constants';

interface TimelineMarkersProps {
  totalDuration: number;
  onTimeClick?: (timeInSeconds: number) => void;
  zoomScale?: number;
}

export const TimelineMarkers: React.FC<TimelineMarkersProps> = ({
  totalDuration,
  onTimeClick,
  zoomScale = 1
}) => {
  const generateMarkers = () => {
    const markers = [];
    
    // Calculate appropriate interval based on duration AND zoom level
    // When zoomed in (higher zoomScale), show more granular markers
    // When zoomed out (lower zoomScale), show less granular markers
    const effectiveDuration = totalDuration / zoomScale;
    
    let interval: number;
    if (effectiveDuration <= 5) {
      interval = 0.5; // 0.5 second intervals for very zoomed in
    } else if (effectiveDuration <= 10) {
      interval = 1; // 1 second intervals
    } else if (effectiveDuration <= 30) {
      interval = 2; // 2 second intervals
    } else if (effectiveDuration <= 60) {
      interval = 5; // 5 second intervals
    } else if (effectiveDuration <= 300) {
      interval = 10; // 10 second intervals
    } else if (effectiveDuration <= 1800) {
      interval = 30; // 30 second intervals
    } else {
      interval = 60; // 1 minute intervals for longer durations
    }

    for (let time = 0; time <= totalDuration; time += interval) {
      // Adjust major marker calculation based on interval
      let majorMultiplier: number;
      if (interval <= 0.5) {
        majorMultiplier = 4; // Every 2 seconds when interval is 0.5s
      } else if (interval <= 1) {
        majorMultiplier = 5; // Every 5 seconds when interval is 1s
      } else if (interval <= 2) {
        majorMultiplier = 5; // Every 10 seconds when interval is 2s
      } else if (interval <= 5) {
        majorMultiplier = 2; // Every 10 seconds when interval is 5s
      } else if (interval <= 10) {
        majorMultiplier = 3; // Every 30 seconds when interval is 10s
      } else {
        majorMultiplier = 2; // Every 60 seconds when interval is 30s or 60s
      }
      
      const isMajor = time % (interval * majorMultiplier) === 0 || time === 0;
      const shouldShowLabel = isMajor;
      const positionPercentage = (time / totalDuration) * 100;

      markers.push(
        <div
          key={time}
          className="absolute flex flex-col items-center"
          style={{
            left: `${positionPercentage}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <div
            className={`w-px bg-timeline-tick ${isMajor ? 'h-3' : 'h-2'} ${time > totalDuration ? 'opacity-30' : ''}`}
          />
          {shouldShowLabel && (
            <span className={`text-xs mt-1 select-none whitespace-nowrap ${time > totalDuration ? 'text-text-disabled opacity-60' : 'text-text-secondary'}`}>
              {time < 60 ? `${Math.round(time * 10) / 10}s` : `${Math.floor(time / 60)}:${String(Math.round(time % 60)).padStart(2, '0')}`}
            </span>
          )}
        </div>
      );
    }

    return markers;
  };

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      // Prevent event from bubbling up to timeline container (prevents marquee selection)
      event.stopPropagation();
      
      const rect = event.currentTarget.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickPosition = clickX / rect.width; // 0 to 1
      const timeInSeconds = clickPosition * totalDuration;
      
      if (timeInSeconds >= 0 && timeInSeconds <= totalDuration) {
        onTimeClick?.(Math.max(0, Math.min(totalDuration, timeInSeconds)));
      }
    },
    [totalDuration, onTimeClick]
  );

  return (
    <div
      className="relative bg-surface-elevated/95 border-b border-border cursor-pointer w-full"
      style={{ 
        height: `${TIMELINE_CONSTANTS.MARKERS_HEIGHT}px`,
        minWidth: zoomScale >= 1.0 ? "100%" : "auto"
      }}
      onClick={handleClick}
    >
      {generateMarkers()}
    </div>
  );
};