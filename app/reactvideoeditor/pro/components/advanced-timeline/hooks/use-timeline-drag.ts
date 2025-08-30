import { useCallback, useRef } from 'react';

interface UseTimelineMarkersProps {
  totalDuration: number;
  totalDurationInFrames?: number;
  onTimeClick?: (timeInSeconds: number) => void;
  onFrameChange?: (frame: number) => void;
  onDragStateChange?: (isDragging: boolean) => void;
}

interface DragHandlers {
  handleMove: (clientX: number) => void;
  handleEnd: () => void;
}

export const useTimelineMarkers = ({
  totalDuration,
  totalDurationInFrames,
  onTimeClick,
  onFrameChange,
  onDragStateChange
}: UseTimelineMarkersProps) => {
  const isDraggingRef = useRef(false);

  const initiateDrag = useCallback((
    element: HTMLElement,
    clientX: number,
    onMove: (clientX: number) => void,
    onEnd: () => void
  ): DragHandlers | undefined => {
    // Find the timeline element and its scroll container
    const timelineElement = element.closest('[data-timeline-container]') as HTMLElement || element;
    const scrollContainer = timelineElement?.parentElement as HTMLElement | null;
    if (!timelineElement || !scrollContainer) return;

    // Cache getBoundingClientRect for better performance
    const timelineRect = timelineElement.getBoundingClientRect();
    const timelineWidth = timelineRect.width;
    const timelineLeft = timelineRect.left;

    // Notify that dragging has started
    onDragStateChange?.(true);
    isDraggingRef.current = true;

    // Throttle frame updates for smoother performance
    let lastUpdateTime = 0;
    const throttleDelay = 8; // ~120fps for smoother dragging

    const handleMove = (clientX: number) => {
      const now = performance.now();
      if (now - lastUpdateTime < throttleDelay) return;
      lastUpdateTime = now;

      // Use cached values instead of recalculating getBoundingClientRect
      const scrollLeft = scrollContainer.scrollLeft || 0;
      const x = (clientX - timelineLeft) + scrollLeft;
      const clickPosition = Math.max(0, Math.min(1, x / timelineWidth));
      
      if (onFrameChange && totalDurationInFrames) {
        // Convert position to frame for more accurate scrubbing
        const frame = Math.round(clickPosition * totalDurationInFrames);
        onFrameChange(frame);
      } else if (onTimeClick) {
        // Fallback to time-based callback
        const timeInSeconds = clickPosition * totalDuration;
        onTimeClick(timeInSeconds);
      }
    };

    const handleEnd = () => {
      // Notify that dragging has ended
      onDragStateChange?.(false);
      isDraggingRef.current = false;
      onEnd();
    };

    // Handle the initial position
    handleMove(clientX);

    return { handleMove, handleEnd };
  }, [totalDuration, totalDurationInFrames, onTimeClick, onFrameChange, onDragStateChange]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Allow both scrubbing and regular clicking
    if (!onFrameChange && !onTimeClick) return;
    
    e.preventDefault();
    e.stopPropagation();

    const handleMouseMove = (e: MouseEvent) => {
      dragHandlers?.handleMove(e.clientX);
    };

    const handleMouseUp = () => {
      dragHandlers?.handleEnd();
    };

    const dragHandlers = initiateDrag(
      e.currentTarget as HTMLElement,
      e.clientX,
      () => {},  // Will be handled by handleMouseMove
      () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      }
    );

    if (!dragHandlers) return;

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [initiateDrag]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!onFrameChange && !onTimeClick) return;
    
    e.preventDefault();
    e.stopPropagation();

    const touch = e.touches[0];
    if (!touch) return;

    // Add haptic feedback for better mobile UX
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault(); // Prevent scrolling during drag
      const touch = e.touches[0];
      if (touch) {
        dragHandlers?.handleMove(touch.clientX);
      }
    };

    const handleTouchEnd = () => {
      dragHandlers?.handleEnd();
    };

    const dragHandlers = initiateDrag(
      e.currentTarget as HTMLElement,
      touch.clientX,
      () => {},  // Will be handled by handleTouchMove
      () => {
        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
      }
    );

    if (!dragHandlers) return;

    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd);
  }, [initiateDrag]);

  const handleClick = useCallback(
    (event: React.MouseEvent) => {
      // Don't handle click if this was part of a drag operation
      if (isDraggingRef.current) {
        return;
      }

      // Only handle click for timeline markers
      if (!onTimeClick) return;

      // Prevent event from bubbling up to timeline container (prevents marquee selection)
      event.stopPropagation();
      
      const rect = event.currentTarget.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickPosition = clickX / rect.width; // 0 to 1
      const timeInSeconds = clickPosition * totalDuration;
      
      if (timeInSeconds >= 0 && timeInSeconds <= totalDuration) {
        onTimeClick(Math.max(0, Math.min(totalDuration, timeInSeconds)));
      }
    },
    [totalDuration, onTimeClick]
  );

  return {
    isDragging: isDraggingRef.current,
    handleMouseDown,
    handleTouchStart,
    handleClick
  };
}; 