import React from "react";

/**
 * Props for the TimelineMarker component.
 */
interface TimelineMarkerProps {
  /** Current frame position */
  currentFrame: number;
  
  /** Total duration in frames */
  totalDurationInFrames: number;
  
  /** Zoom scale for calculating position */
  zoomScale?: number;
  
  /** Whether the marker is currently being dragged */
  isDragging?: boolean;
  
  /** Whether splitting mode is enabled (disables pointer events for click-through) */
  splittingEnabled?: boolean;
  
  /** Callback when marker is clicked or dragged */
  onFrameChange?: (frame: number) => void;
  
  /** Callback when dragging starts/ends */
  onDragStateChange?: (isDragging: boolean) => void;
}

/**
 * TimelineMarker component displays the current playback position as a vertical line.
 * Shows a red line with a triangle pointer at the top to indicate current frame.
 */
export const TimelineMarker: React.FC<TimelineMarkerProps> = ({
  currentFrame,
  totalDurationInFrames,
  isDragging = false,
  splittingEnabled = false,
  onFrameChange,
  onDragStateChange,
}) => {
  // Calculate the marker's position as a percentage
  const markerPosition = totalDurationInFrames > 0 
    ? (currentFrame / totalDurationInFrames) * 100 
    : 0;

  // Clamp position between 0 and 100
  const clampedPosition = Math.max(0, Math.min(100, markerPosition));

  // Unified drag logic for both mouse and touch
  const initiateDrag = React.useCallback((
    element: HTMLElement,
    clientX: number,
    onMove: (clientX: number) => void,
    onEnd: () => void
  ) => {
    // Find the zoomable content and its scroll container
    const timelineElement = element.parentElement as HTMLElement | null;
    const scrollContainer = timelineElement?.parentElement as HTMLElement | null;
    if (!timelineElement || !scrollContainer) return;

    // Cache getBoundingClientRect for better performance
    const timelineRect = timelineElement.getBoundingClientRect();
    const timelineWidth = timelineRect.width;
    const timelineLeft = timelineRect.left;

    // Notify that dragging has started
    onDragStateChange?.(true);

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
      const frame = Math.round(clickPosition * totalDurationInFrames);
      onFrameChange?.(frame);
    };

    const handleEnd = () => {
      // Notify that dragging has ended
      onDragStateChange?.(false);
      onEnd();
    };

    // Handle the initial position
    handleMove(clientX);

    return { handleMove, handleEnd };
  }, [onFrameChange, onDragStateChange, totalDurationInFrames]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!onFrameChange || splittingEnabled) return;
    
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
  };

  // Touch event handlers for smooth mobile interactions
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!onFrameChange || splittingEnabled) return;
    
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
  };

  return (
    <div
      className={`absolute top-0 z-50 group ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      data-timeline-marker="playhead"
      style={{
        left: `${clampedPosition}%`,
        transform: "translateX(-50%)",
        height: "100%",
        width: "24px", // Wider interaction area
        pointerEvents: splittingEnabled ? "none" : "auto", // Allow click-through when splitting
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      {/* Main marker line */}
      <div
        className={`absolute top-0 left-1/2 transform -translate-x-1/2 w-[2px] 
          ${isDragging ? "bg-red-600" : "bg-red-500"} shadow-lg`}
        style={{
          height: "100%",
        }}
      />

      {/* Clean rectangular marker head */}
      <div
        className={`absolute -top-[2px] left-1/2 transform -translate-x-1/2 
          w-2.5 h-5 ${isDragging ? "bg-red-600" : "bg-red-500"} 
          rounded-sm shadow-sm`}
      />
    </div>
  );
}; 