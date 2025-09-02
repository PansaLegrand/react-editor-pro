import React, { useCallback } from 'react';
import { TIMELINE_CONSTANTS } from '../constants';

interface TimelineMarkersProps {
  totalDuration: number;
  onTimeClick?: (timeInSeconds: number) => void;
  onDragStateChange?: (isDragging: boolean) => void;
  zoomScale?: number;
}

export const TimelineMarkers: React.FC<TimelineMarkersProps> = ({
  totalDuration,
  onTimeClick,
  onDragStateChange,
  zoomScale = 1
}) => {
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!onTimeClick) return;
    
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    let hasMoved = false;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = Math.abs(e.clientX - startX);
      const deltaY = Math.abs(e.clientY - startY);
      
      // If mouse has moved more than 3 pixels, consider it a drag
      if (deltaX > 3 || deltaY > 3) {
        if (!hasMoved) {
          hasMoved = true;
          onDragStateChange?.(true);
        }
        
        // Continue dragging - use the timeline markers container
        const container = document.querySelector('.timeline-markers-container') as HTMLElement;
        if (container) {
          const rect = container.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const clickPosition = Math.max(0, Math.min(1, x / rect.width));
          const timeInSeconds = clickPosition * totalDuration;
          onTimeClick?.(Math.max(0, Math.min(totalDuration, timeInSeconds)));
        }
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      
      if (!hasMoved) {
        // This was a click, not a drag
        const container = document.querySelector('.timeline-markers-container') as HTMLElement;
        if (container) {
          const rect = container.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const clickPosition = clickX / rect.width;
          const timeInSeconds = clickPosition * totalDuration;
          
          if (timeInSeconds >= 0 && timeInSeconds <= totalDuration) {
            onTimeClick?.(Math.max(0, Math.min(totalDuration, timeInSeconds)));
          }
        }
      }
      
      onDragStateChange?.(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [onTimeClick, totalDuration, onDragStateChange]);

  // Touch event handlers for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (!onTimeClick) return;
    
    e.preventDefault();
    e.stopPropagation();

    const touch = e.touches[0];
    if (!touch) return;

    const startX = touch.clientX;
    const startY = touch.clientY;

    // Add haptic feedback
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }

    let hasMoved = false;

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      if (!touch) return;

      const deltaX = Math.abs(touch.clientX - startX);
      const deltaY = Math.abs(touch.clientY - startY);
      
      // If touch has moved more than 3 pixels, consider it a drag
      if (deltaX > 3 || deltaY > 3) {
        if (!hasMoved) {
          hasMoved = true;
          onDragStateChange?.(true);
        }
        
        // Continue dragging
        const container = document.querySelector('.timeline-markers-container') as HTMLElement;
        if (container) {
          const rect = container.getBoundingClientRect();
          const x = touch.clientX - rect.left;
          const clickPosition = Math.max(0, Math.min(1, x / rect.width));
          const timeInSeconds = clickPosition * totalDuration;
          onTimeClick?.(Math.max(0, Math.min(totalDuration, timeInSeconds)));
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      
      if (!hasMoved && e.changedTouches[0]) {
        // This was a tap, not a drag
        const touch = e.changedTouches[0];
        const container = document.querySelector('.timeline-markers-container') as HTMLElement;
        if (container) {
          const rect = container.getBoundingClientRect();
          const clickX = touch.clientX - rect.left;
          const clickPosition = clickX / rect.width;
          const timeInSeconds = clickPosition * totalDuration;
          
          if (timeInSeconds >= 0 && timeInSeconds <= totalDuration) {
            onTimeClick?.(Math.max(0, Math.min(totalDuration, timeInSeconds)));
          }
        }
      }
      
      onDragStateChange?.(false);
    };

    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd);
  }, [onTimeClick, totalDuration, onDragStateChange]);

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
            className={`w-px bg-[var(--timeline-tick)] ${isMajor ? 'h-3' : 'h-2'} ${time > totalDuration ? 'opacity-30' : ''}`}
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

  return (
    <div
      className="relative bg-surface-elevated/95 border-b border-border cursor-pointer w-full"
      style={{ 
        height: `${TIMELINE_CONSTANTS.MARKERS_HEIGHT}px`,
        minWidth: zoomScale >= 1.0 ? "100%" : "auto"
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {generateMarkers()}
    </div>
  );
};