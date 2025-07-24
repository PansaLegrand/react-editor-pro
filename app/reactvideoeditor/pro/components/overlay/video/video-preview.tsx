/**
 * VideoPreview Component
 *
 * A reusable component for displaying video overlay previews.
 * Shows the video thumbnail with proper aspect ratio and styling.
 *
 * @component
 */

import React from "react";
import { ClipOverlay } from "../../../types";

interface VideoPreviewProps {
  /** The video overlay to preview */
  overlay: ClipOverlay;
  /** Optional CSS class name for additional styling */
  className?: string;
}

/**
 * VideoPreview component for displaying video overlay thumbnails
 */
export const VideoPreview: React.FC<VideoPreviewProps> = ({
  overlay,
  className = "",
}) => {

  if(!overlay.content) {
    console.error("No content found for video overlay", overlay);
    return null;
  }

  return (
    <div className={`relative aspect-[16/5] w-full overflow-hidden rounded-sm border bg-background ${className}`}>
      <img
        src={overlay.content}
        alt="Video preview"
        className="h-full w-full object-cover"
        style={{
          filter: overlay.styles?.filter || 'none',
          opacity: overlay.styles?.opacity ?? 1,
          objectFit: overlay.styles?.objectFit || 'cover'
        }}
      />
    </div>
  );
};