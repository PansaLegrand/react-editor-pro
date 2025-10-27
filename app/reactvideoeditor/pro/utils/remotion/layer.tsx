import React, { useMemo, useCallback } from "react";
import { Sequence } from "remotion";
import type { FontInfo } from "@remotion/google-fonts";

import { Overlay, OverlayType, ClipOverlay, ImageOverlay } from "../../types";
import { LayerContent } from "./layer-content";

/**
 * Props for the Layer component
 * @interface LayerProps
 * @property {Overlay} overlay - The overlay object containing position, dimensions, and content information
 * @property {number | null} selectedOverlayId - ID of the currently selected overlay, used for interaction states
 * @property {string | undefined} baseUrl - The base URL for the video
 * @property {Function} changeOverlay - Function to update overlay properties
 * @property {Record<string, FontInfo>} fontInfos - Font infos for rendering (populated during SSR/Lambda rendering)
 */
export const Layer: React.FC<{
  overlay: Overlay;
  selectedOverlayId: number | null;
  baseUrl?: string;
  fontInfos?: Record<string, FontInfo>;
  changeOverlay?: (
    overlayId: number,
    updater: (overlay: Overlay) => Overlay
  ) => void;
}> = ({ overlay, selectedOverlayId, baseUrl, fontInfos, changeOverlay }) => {
  /**
   * Memoized style calculations for the layer
   * Handles positioning, dimensions, rotation, and z-index based on:
   * - Overlay position (left, top)
   * - Dimensions (width, height)
   * - Rotation
   * - Row position for z-index stacking
   * - Selection state for pointer events
   *
   * @returns {React.CSSProperties} Computed styles for the layer
   */
  const style: React.CSSProperties = useMemo(() => {
    // Higher row numbers should be at the bottom
    // e.g. row 4 = z-index 60, row 0 = z-index 100
    const zIndex = 100 - (overlay.row || 0) * 10;

    return {
      position: "absolute",
      left: overlay.left,
      top: overlay.top,
      width: overlay.width,
      height: overlay.height,
      transform: `rotate(${overlay.rotation || 0}deg)`,
      transformOrigin: "center center",
      zIndex,
      // Always disable pointer events on the actual content layer
      // Interaction happens through SelectionOutline component instead
      pointerEvents: "none",
    };
  }, [
    overlay.height,
    overlay.left,
    overlay.top,
    overlay.width,
    overlay.rotation,
    overlay.row,
  ]);

  /**
   * Handle double-click to enable cropping for VIDEO and IMAGE overlays
   */
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      console.log("Layer double-click detected!", overlay.type, overlay.id);
      e.stopPropagation();
      
      if (!changeOverlay) {
        console.log("No changeOverlay function available");
        return;
      }
      
      // Only enable crop for VIDEO and IMAGE types
      if (overlay.type === OverlayType.VIDEO || overlay.type === OverlayType.IMAGE) {
        const currentOverlay = overlay as ClipOverlay | ImageOverlay;
        console.log("Croppable overlay detected, cropEnabled:", currentOverlay.styles?.cropEnabled);
        
        // If crop is not already enabled, enable it with default values
        if (!currentOverlay.styles?.cropEnabled) {
          console.log("Enabling crop for overlay", overlay.id);
          changeOverlay(overlay.id, (o) => {
            const updatedOverlay = o as ClipOverlay | ImageOverlay;
            return {
              ...updatedOverlay,
              styles: {
                ...updatedOverlay.styles,
                cropEnabled: true,
                cropX: updatedOverlay.styles?.cropX ?? 0,
                cropY: updatedOverlay.styles?.cropY ?? 0,
                cropWidth: updatedOverlay.styles?.cropWidth ?? 100,
                cropHeight: updatedOverlay.styles?.cropHeight ?? 100,
              },
            };
          });
        } else {
          console.log("Crop already enabled");
        }
      } else {
        console.log("Not a croppable overlay type");
      }
    },
    [overlay, changeOverlay]
  );

  /**
   * Special handling for sound overlays
   * Sound overlays don't need positioning or visual representation,
   * they just need to be sequenced correctly
   */
  if (overlay.type === "sound") {
    return (
      <Sequence
        key={overlay.id}
        from={overlay.from}
        durationInFrames={overlay.durationInFrames}
      >
        <LayerContent overlay={overlay} {...(baseUrl && { baseUrl })} {...(fontInfos && { fontInfos })} />
      </Sequence>
    );
  }

  /**
   * Standard layer rendering for visual elements
   * Wraps the content in a Sequence for timing control and
   * a positioned div for layout management
   */
  return (
    <Sequence
      key={overlay.id}
      from={overlay.from}
      durationInFrames={overlay.durationInFrames}
      layout="none"
    >
      <div 
        style={style} 
        onDoubleClick={handleDoubleClick}
      >
        <LayerContent overlay={overlay} {...(baseUrl && { baseUrl })} {...(fontInfos && { fontInfos })} />
      </div>
    </Sequence>
  );
}; 