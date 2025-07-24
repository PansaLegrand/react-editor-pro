import React from "react";
import { ClipOverlay, ImageOverlay } from "../../types";
import { useEditorContext } from "../../contexts/editor-context";
import { useKeyframes } from "../../hooks/use-keyframes";

/**
 * Props for the TimelineKeyframes component
 */
interface TimelineKeyframesProps {
  /** The overlay object containing video/animation data */
  overlay: ClipOverlay | ImageOverlay;
  /** The current frame number in the timeline */
  currentFrame: number;
  /** Scale factor for timeline zoom level */
  zoomScale: number;
  /** Callback when loading state changes */
  onLoadingChange?: (isLoading: boolean) => void;
}

/**
 * TimelineKeyframes component displays a timeline of video frames
 * with preview thumbnails at regular intervals.
 *
 * @component
 * @param props.overlay - The overlay object containing video/animation data
 * @param props.currentFrame - The current frame number in the timeline
 * @param props.zoomScale - Scale factor for timeline zoom level
 * @param props.onLoadingChange - Callback when loading state changes
 *
 * @example
 * ```tsx
 * <TimelineKeyframes
 *   overlay={videoOverlay}
 *   currentFrame={30}
 *   zoomScale={1}
 *   onLoadingChange={(isLoading) => console.log('Loading:', isLoading)}
 * />
 * ```
 */
export const TimelineKeyframes: React.FC<TimelineKeyframesProps> = ({
  overlay,
  currentFrame,
  zoomScale,
  onLoadingChange,
}) => {
  const { fps, disableVideoKeyframes, baseUrl } = useEditorContext();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { frames, previewFrames, isLoading } = useKeyframes({
    overlay,
    containerRef,
    currentFrame,
    zoomScale,
    baseUrl,
  });

  React.useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  // Only show loaded frames
  const loadedFrames = frames.filter(Boolean);
  const TOTAL_SLOTS = 5;

  // Create an array of frames to display, filling remaining slots with the last loaded frame
  const displayFrames = Array(TOTAL_SLOTS)
    .fill(null)
    .map((_, index) => {
      if (index < loadedFrames.length) {
        return loadedFrames[index];
      }
      // Fill remaining slots with the last loaded frame
      return loadedFrames[loadedFrames.length - 1] || null;
    });

  if (disableVideoKeyframes) {
    return (
                      <div className="flex h-full overflow-hidden w-full bg-keyframe-pink hover:bg-keyframe-pink-hover dark:bg-keyframe-pink dark:hover:bg-keyframe-pink-hover"></div>
    );
  }

  return (
    <div
      ref={containerRef}
                      className="flex h-full overflow-hidden w-full bg-keyframe-slate dark:bg-background"
    >
      <div className="flex h-full w-full">
        {displayFrames.map((frame, index) => {
          const previewFrame =
            previewFrames[Math.min(index, previewFrames.length - 1)];
          const isLast = index === TOTAL_SLOTS - 1;
          const timestamp = previewFrame ? Math.floor(previewFrame / fps) : 0;

          return (
            <div
              key={`${overlay.id}-${index}`}
              className={`relative ${
                !isLast ? "border-r" : ""
              }`}
              style={{ width: `${100 / TOTAL_SLOTS}%` }}
            >
              {frame && (
                <div className="relative h-full w-full group">
                  <img
                    src={frame}
                    alt={`Frame at ${timestamp}s`}
                    className="w-full h-full object-cover transition-opacity group-hover:opacity-90"
                    loading="eager"
                    style={{
                      imageRendering: "crisp-edges",
                    }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
