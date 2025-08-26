import { useState, useCallback } from 'react';
import { calculateMousePosition } from '../utils';

/**
 * Custom hook to handle timeline mouse interactions
 * Manages ghost marker positioning and drag states
 */
export const useTimelineInteractions = (timelineRef: React.RefObject<HTMLDivElement>) => {
  const [ghostMarkerPosition, setGhostMarkerPosition] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);

  // Handle mouse movement to show ghost marker
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) {
      const rect = timelineRef?.current?.getBoundingClientRect();
      if (rect) {
        const position = calculateMousePosition(e.clientX, rect);
        setGhostMarkerPosition(position);
      }
    }
  }, [isDragging, timelineRef]);

  // Handle mouse leave to hide ghost marker
  const handleMouseLeave = useCallback(() => {
    setGhostMarkerPosition(null);
  }, []);

  return {
    ghostMarkerPosition,
    isDragging,
    isContextMenuOpen,
    setIsDragging,
    setIsContextMenuOpen,
    handleMouseMove,
    handleMouseLeave,
  };
}; 