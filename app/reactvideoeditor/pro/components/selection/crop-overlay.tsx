import React, { useCallback } from "react";
import { useCurrentScale } from "remotion";
import { ClipOverlay, ImageOverlay } from "../../types";

// Generic type for overlays that support cropping
type CroppableOverlay = ClipOverlay | ImageOverlay;

const CROP_LINE_WIDTH = 4;
const CROP_BAR_LENGTH = 30; // Length of the drag bars
const CROP_CORNER_LENGTH = 10; // Length of the corner L-shaped handles

/**
 * CropOverlay component renders draggable crop lines within an overlay's bounds.
 * It shows visual crop boundaries that can be adjusted by dragging the edges.
 * Works with both video and image overlays.
 *
 * @component
 * @param {Object} props
 * @param {CroppableOverlay} props.overlay - The overlay object with crop settings
 * @param {Function} props.onCropChange - Callback to update crop values
 */
export const CropOverlay: React.FC<{
  overlay: CroppableOverlay;
  onCropChange: (
    property: 'cropX' | 'cropY' | 'cropWidth' | 'cropHeight',
    value: number
  ) => void;
}> = ({ overlay, onCropChange }) => {
  const scale = useCurrentScale();
  const lineWidth = Math.ceil(CROP_LINE_WIDTH / scale);
  const barLength = Math.ceil(CROP_BAR_LENGTH / scale);
  const cornerLength = Math.ceil(CROP_CORNER_LENGTH / scale);

  const cropX = overlay.styles.cropX || 0;
  const cropY = overlay.styles.cropY || 0;
  const cropWidth = overlay.styles.cropWidth || 100;
  const cropHeight = overlay.styles.cropHeight || 100;

  // Calculate crop boundaries in pixels relative to the overlay
  const cropLeftPx = (cropX / 100) * overlay.width;
  const cropTopPx = (cropY / 100) * overlay.height;
  const cropRightPx = ((cropX + cropWidth) / 100) * overlay.width;
  const cropBottomPx = ((cropY + cropHeight) / 100) * overlay.height;

  const createDragHandler = useCallback(
    (type: 'left' | 'right' | 'top' | 'bottom') => {
      return (e: React.MouseEvent) => {
        e.stopPropagation();
        if (e.button !== 0) return;

        const initialX = e.clientX;
        const initialY = e.clientY;

        const onPointerMove = (pointerMoveEvent: PointerEvent) => {
          const offsetX = (pointerMoveEvent.clientX - initialX) / scale;
          const offsetY = (pointerMoveEvent.clientY - initialY) / scale;

          if (type === 'left') {
            // Moving left edge - affects cropX and cropWidth
            const newCropLeftPx = Math.max(0, Math.min(cropRightPx - 10, cropLeftPx + offsetX));
            const newCropX = (newCropLeftPx / overlay.width) * 100;
            const newCropWidth = cropWidth - (newCropX - cropX);
            onCropChange('cropX', Math.round(newCropX));
            onCropChange('cropWidth', Math.round(newCropWidth));
            return;
          }

          if (type === 'right') {
            // Moving right edge - affects cropWidth
            const newCropRightPx = Math.max(cropLeftPx + 10, Math.min(overlay.width, cropRightPx + offsetX));
            const newCropWidth = ((newCropRightPx - cropLeftPx) / overlay.width) * 100;
            onCropChange('cropWidth', Math.round(newCropWidth));
            return;
          }

          if (type === 'top') {
            // Moving top edge - affects cropY and cropHeight
            const newCropTopPx = Math.max(0, Math.min(cropBottomPx - 10, cropTopPx + offsetY));
            const newCropY = (newCropTopPx / overlay.height) * 100;
            const newCropHeight = cropHeight - (newCropY - cropY);
            onCropChange('cropY', Math.round(newCropY));
            onCropChange('cropHeight', Math.round(newCropHeight));
            return;
          }

          if (type === 'bottom') {
            // Moving bottom edge - affects cropHeight
            const newCropBottomPx = Math.max(cropTopPx + 10, Math.min(overlay.height, cropBottomPx + offsetY));
            const newCropHeight = ((newCropBottomPx - cropTopPx) / overlay.height) * 100;
            onCropChange('cropHeight', Math.round(newCropHeight));
            return;
          }
        };

        const onPointerUp = () => {
          window.removeEventListener("pointermove", onPointerMove);
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerup", onPointerUp, { once: true });
      };
    },
    [overlay, scale, cropX, cropY, cropWidth, cropHeight, cropLeftPx, cropTopPx, cropRightPx, cropBottomPx, onCropChange]
  );

  // Don't render if crop is not enabled
  if (!overlay.styles.cropEnabled) {
    return null;
  }

  // Base z-index should be higher than selection outline but lower than resize handles
  const baseZIndex = 15000;

  // Drag bar styles
  const dragBarStyle: React.CSSProperties = {
    position: "absolute",
    backgroundColor: "white",
    pointerEvents: "all",
    zIndex: baseZIndex + 1,
  };

  return (
    <>
      {/* Left drag bar */}
      <div
        style={{
          ...dragBarStyle,
          left: cropLeftPx - lineWidth,
          top: cropTopPx + (cropBottomPx - cropTopPx) / 2 - barLength / 2,
          width: lineWidth,
          height: barLength,
          cursor: "ew-resize",
        }}
        onPointerDown={createDragHandler('left')}
      />

      {/* Right drag bar */}
      <div
        style={{
          ...dragBarStyle,
          left: cropRightPx,
          top: cropTopPx + (cropBottomPx - cropTopPx) / 2 - barLength / 2,
          width: lineWidth,
          height: barLength,
          cursor: "ew-resize",
        }}
        onPointerDown={createDragHandler('right')}
      />

      {/* Top drag bar */}
      <div
        style={{
          ...dragBarStyle,
          left: cropLeftPx + (cropRightPx - cropLeftPx) / 2 - barLength / 2,
          top: cropTopPx - lineWidth,
          width: barLength,
          height: lineWidth,
          cursor: "ns-resize",
        }}
        onPointerDown={createDragHandler('top')}
      />

      {/* Bottom drag bar */}
      <div
        style={{
          ...dragBarStyle,
          left: cropLeftPx + (cropRightPx - cropLeftPx) / 2 - barLength / 2,
          top: cropBottomPx,
          width: barLength,
          height: lineWidth,
          cursor: "ns-resize",
        }}
        onPointerDown={createDragHandler('bottom')}
      />

      {/* Corner handles */}
      {/* Top-left corner - L shape */}
      <div
        style={{
          position: "absolute",
          left: cropLeftPx - lineWidth,
          top: cropTopPx - lineWidth,
          width: cornerLength,
          height: cornerLength,
          pointerEvents: "all",
          cursor: "nw-resize",
          zIndex: baseZIndex + 2,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          // Handle both left and top simultaneously
          const leftHandler = createDragHandler('left');
          const topHandler = createDragHandler('top');
          leftHandler(e);
          topHandler(e);
        }}
      >
        {/* Horizontal line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: cornerLength,
            height: lineWidth,
            backgroundColor: "white",
          }}
        />
        {/* Vertical line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: lineWidth,
            height: cornerLength,
            backgroundColor: "white",
          }}
        />
      </div>

      {/* Top-right corner - L shape */}
      <div
        style={{
          position: "absolute",
          left: cropRightPx - cornerLength + lineWidth,
          top: cropTopPx - lineWidth,
          width: cornerLength,
          height: cornerLength,
          pointerEvents: "all",
          cursor: "ne-resize",
          zIndex: baseZIndex + 2,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          const rightHandler = createDragHandler('right');
          const topHandler = createDragHandler('top');
          rightHandler(e);
          topHandler(e);
        }}
      >
        {/* Horizontal line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: cornerLength,
            height: lineWidth,
            backgroundColor: "white",
          }}
        />
        {/* Vertical line */}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: lineWidth,
            height: cornerLength,
            backgroundColor: "white",
          }}
        />
      </div>

      {/* Bottom-left corner - L shape */}
      <div
        style={{
          position: "absolute",
          left: cropLeftPx - lineWidth,
          top: cropBottomPx - cornerLength + lineWidth,
          width: cornerLength,
          height: cornerLength,
          pointerEvents: "all",
          cursor: "sw-resize",
          zIndex: baseZIndex + 2,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          const leftHandler = createDragHandler('left');
          const bottomHandler = createDragHandler('bottom');
          leftHandler(e);
          bottomHandler(e);
        }}
      >
        {/* Horizontal line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: cornerLength,
            height: lineWidth,
            backgroundColor: "white",
          }}
        />
        {/* Vertical line */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: lineWidth,
            height: cornerLength,
            backgroundColor: "white",
          }}
        />
      </div>

      {/* Bottom-right corner - L shape */}
      <div
        style={{
          position: "absolute",
          left: cropRightPx - cornerLength + lineWidth,
          top: cropBottomPx - cornerLength + lineWidth,
          width: cornerLength,
          height: cornerLength,
          pointerEvents: "all",
          cursor: "se-resize",
          zIndex: baseZIndex + 2,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          const rightHandler = createDragHandler('right');
          const bottomHandler = createDragHandler('bottom');
          rightHandler(e);
          bottomHandler(e);
        }}
      >
        {/* Horizontal line */}
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: cornerLength,
            height: lineWidth,
            backgroundColor: "white",
          }}
        />
        {/* Vertical line */}
        <div
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: lineWidth,
            height: cornerLength,
            backgroundColor: "white",
          }}
        />
      </div>
    </>
  );
}; 