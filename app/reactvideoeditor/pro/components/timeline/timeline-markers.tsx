import { FPS } from "@/app/constants";
import React, { JSX, useCallback } from "react";


/**
 * Props for the TimeMarkers component
 * @typedef {Object} TimeMarkersProps
 * @property {number} durationInFrames - Total number of frames in the timeline
 * @property {function} onTimelineClick - Callback function when timeline is clicked
 * @property {number} zoomScale - Current zoom level of the timeline
 */
type TimeMarkersProps = {
  durationInFrames: number;
  handleTimelineClick?: (clickPosition: number) => void;
  zoomScale: number;
};

/**
 * Renders timeline markers with adaptive scaling based on zoom level
 * Displays time indicators and clickable markers for timeline navigation
 */
export const TimeMarkers = ({
  durationInFrames,
  handleTimelineClick,
  zoomScale,
}: TimeMarkersProps): JSX.Element => {

  const generateMarkers = (): JSX.Element[] => {
    const markers: JSX.Element[] = [];
    // Calculate total seconds more precisely using frames
    const totalSeconds = durationInFrames / FPS;

    // Add safety check to prevent extreme marker generation
    // Allow more markers at high zoom levels for precision
    const MAX_MARKERS = zoomScale > 6 ? 1000 : 500;

    // Dynamic interval calculation based on zoom level
    const baseInterval = (() => {
      // More aggressive target marker count at high zoom levels
      const targetMarkerCount = zoomScale > 6 
        ? Math.max(20, Math.min(80, Math.floor(50 * zoomScale)))
        : Math.max(8, Math.min(40, Math.floor(25 * zoomScale)));
      
      const rawInterval = totalSeconds / targetMarkerCount;

      // Adjusted nice intervals to include more precise measurements
      // When zoom is over 15, include millisecond-level intervals
      const niceIntervals = zoomScale > 6 
        ? [0.001, 0.002, 0.005, 0.01, 0.02, 0.025, 0.04, 0.05, 0.08, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300]
        : [0.04, 0.08, 0.1, 0.2, 0.25, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300];
      
      return niceIntervals.reduce((prev, curr) =>
        Math.abs(curr - rawInterval) < Math.abs(prev - rawInterval)
          ? curr
          : prev
      );
    })();

    // Calculate sub-intervals for different marker types
    const majorInterval = baseInterval;
    const minorInterval = baseInterval / 4;
    const microInterval = baseInterval / 8;
    // At high zoom levels, show labels much more frequently for precision
    const labelInterval = zoomScale > 25 
      ? minorInterval  // Show labels at every minor interval for very high zoom
      : zoomScale > 6 
      ? majorInterval  // Show labels at every major interval for high zoom
      : majorInterval * 2; // Default: show labels at every 2nd major interval

    // Generate marker elements with safety limits
    let markerCount = 0;
    for (let time = 0; time <= totalSeconds; time += microInterval) {
      // Safety check to prevent too many markers
      if (markerCount >= MAX_MARKERS) {
        console.warn(
          `Reached maximum marker limit (${MAX_MARKERS}). Stopping marker generation.`
        );
        break;
      }

      const [minutes, seconds] = [Math.floor(time / 60), time % 60];
      const isMainMarker = Math.abs(time % majorInterval) < 0.001;
      const isIntermediateMarker = Math.abs(time % minorInterval) < 0.001;
      const shouldShowLabel = zoomScale > 25 
        ? isIntermediateMarker && Math.abs(time % labelInterval) < 0.001
        : isMainMarker && Math.abs(time % labelInterval) < 0.001;

      const markerElement = (
        <div
          key={time}
          className="absolute top-1 flex flex-col items-center"
          data-timeline-marker="tick"
          style={{
            left: `${(time / totalSeconds) * 100}%`,
            transform: "translateX(-50%)",
          }}
        >
          <div
            className={`
              ${
                isMainMarker
                  ? "h-2 w-[1px] bg-timeline-tick"
                  : isIntermediateMarker
                  ? "h-1 w-px bg-timeline-tick"
                  : "h-0.5 w-px bg-timeline-tick"
              }
              transition-all duration-150 ease-in-out
              hover:bg-timeline-tick-hover
            `}
            data-timeline-marker="indicator"
          />
          {shouldShowLabel && (
            <span
              className={`
                text-[9px] mt-1.5 tracking-tight
                ${
                  isMainMarker
                    ? "text-text-secondary"
                    : "text-text-secondary"
                }
                mt-0.5 select-none
                duration-150
              `}
              data-timeline-marker="label"
            >
              {minutes > 0
                ? `${minutes}m ${seconds.toString().padStart(2, "0")}s`
                : zoomScale > 6 && baseInterval < 0.1
                ? `${(seconds * 1000).toFixed(seconds < 0.01 ? 1 : 0)}ms`
                : zoomScale > 6 && baseInterval < 1
                ? `${(seconds * 1000).toFixed(0)}ms`
                : `${seconds.toFixed(baseInterval < 0.1 ? 3 : 2)}s`}
            </span>
          )}
        </div>
      );

      markers.push(markerElement);
      markerCount++;
    }

    return markers;
  };

  /**
   * Handles click events on the timeline
   * Calculates the relative position of the click and calls the handler
   * Only processes clicks that originated on the timeline markers, not bubbled from items
   */
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      // Only process clicks that originated on the timeline itself, not from items
      if (
        event.target === event.currentTarget ||
        (event.target as HTMLElement).closest("[data-timeline-marker]")
      ) {
        const { left, width } = event.currentTarget.getBoundingClientRect();
        const clickPosition = (event.clientX - left) / width;
        // Convert click position to an integer frame number
        const actualFrame = Math.round(clickPosition * durationInFrames);
        if (handleTimelineClick) {
          handleTimelineClick(actualFrame);
        }
      }
    },
    [handleTimelineClick, durationInFrames]
  );

  return (
    <div
      className="absolute top-0 left-0 right-0 h-12  
        cursor-pointer
        z-10"
      data-timeline-marker="root"
      onClick={handleClick}
    >
      {generateMarkers()}
    </div>
  );
};
