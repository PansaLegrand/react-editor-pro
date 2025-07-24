/**
 * ImagePreview Component
 *
 * A reusable component for displaying image overlay previews.
 * Shows the image with proper aspect ratio and styling.
 *
 * @component
 */

import React from "react";
import { ImageOverlay } from "../../../types";

interface ImagePreviewProps {
  /** The image overlay to preview */
  overlay: ImageOverlay;
  /** Optional CSS class name for additional styling */
  className?: string;
}

/**
 * ImagePreview component for displaying image overlay thumbnails
 */
export const ImagePreview: React.FC<ImagePreviewProps> = ({
  overlay,
  className = "",
}) => {

  if(!overlay.src) {
    console.error("No src found for image overlay", overlay);
    return null;
  }

  return (
    <div className={`relative aspect-[16/5] w-full overflow-hidden rounded-sm border border-border bg-muted/40 ${className}`}>
      <img
        src={overlay.src}
        alt="Image preview"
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