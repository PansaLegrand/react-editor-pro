import React from "react";

/**
 * Props for the TimelineGhostMarker component.
 */
interface TimelineGhostMarkerProps {
  /** The position of the ghost marker as a percentage (0-100) */
  position: number | null;
  
  /** Indicates whether a dragging action is currently in progress. */
  isDragging?: boolean;

  /** Indicates whether the context menu is open. */
  isContextMenuOpen?: boolean;
  
  /** Indicates whether the timeline is being scrubbed. */
  isScrubbing?: boolean;
  
  /** Indicates whether splitting mode is enabled. */
  isSplittingEnabled?: boolean;
  
  /** Total duration in seconds for calculating relative position */
  totalDuration: number;
  
  /** Current time in seconds */
  currentTime?: number;
  
  /** Zoom scale for calculating position */
  zoomScale?: number;
}

/**
 * TimelineGhostMarker component displays a vertical line with a rectangular head on top to indicate a specific position.
 * It's typically used in editing interfaces to show potential insertion points, selections, or scrubbing positions.
 * 
 * This is adapted from the original GhostMarker to work with the advanced-timeline architecture
 * using props instead of Zustand store.
 *
 * @param {TimelineGhostMarkerProps} props - The props for the TimelineGhostMarker component.
 * @returns {React.ReactElement | null} The rendered TimelineGhostMarker or null if it should not be displayed.
 */
export const TimelineGhostMarker: React.FC<TimelineGhostMarkerProps> = ({
  position,
  isDragging = false,
  isContextMenuOpen = false,
  isScrubbing = false,
  isSplittingEnabled = false,
}) => {
  // Don't render when position is not set or when context menu is open
  if (position === null || isContextMenuOpen) {
    return null;
  }

  // Hide when splitting mode is enabled
  if (isSplittingEnabled) {
    return null;
  }

  // Hide during dragging operations unless we're scrubbing
  if (isDragging && !isScrubbing) {
    return null;
  }

  // Different styling for scrubbing vs normal ghost marker
  const isScrubbingMarker = isScrubbing && !isDragging;
  const lineColor = isScrubbingMarker
    ? "bg-blue-600"
    : "bg-sky-500";
  const headColor = isScrubbingMarker
    ? "bg-blue-600"
    : "bg-sky-500";

  return (
    <div
      className="absolute top-0 pointer-events-none z-40"
      style={{
        left: `${position}%`,
        transform: "translateX(-50%)",
        height: "100%",
        width: "24px", // Wider interaction area to match timeline marker
      }}
    >
      {/* Main marker line */}
      <div
        className={`absolute top-0 left-1/2 transform -translate-x-1/2 w-[2px] 
          ${lineColor} shadow-lg`}
        style={{
          height: "100%",
        }}
      />

      {/* Clean rectangular marker head */}
      <div
        className={`absolute -top-[2px] left-1/2 transform -translate-x-1/2 
          w-2.5 h-5 ${headColor} rounded-sm shadow-sm`}
      />
    </div>
  );
}; 