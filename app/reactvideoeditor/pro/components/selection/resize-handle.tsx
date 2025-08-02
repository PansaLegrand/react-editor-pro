import React, { useCallback, useMemo } from "react";
import { useCurrentScale } from "remotion";
import { Overlay, OverlayType } from "../../types";
import { useEditorContext } from "../../contexts/editor-context";
import { useAlignmentGuides } from "../../hooks/use-alignment-guides";

const HANDLE_SIZE = 12;

/**
 * ResizeHandle component renders a draggable handle for resizing overlays in the editor.
 * It appears as a small white square with a blue border at the corners of a selected overlay.
 *
 * @component
 * @param {Object} props
 * @param {'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'} props.type - Position of the handle
 * @param {Function} props.setOverlay - Callback to update the overlay's properties
 * @param {Overlay} props.overlay - The overlay object being resized
 *
 * Features:
 * - Scales appropriately with zoom level using Remotion's useCurrentScale
 * - Maintains correct z-index based on overlay row position
 * - Supports dragging to resize from any corner
 * - Prevents resizing below 1x1 pixels
 * - Updates overlay dimensions and position in real-time while dragging
 * - Not displayed for sound-type overlays
 */
export const ResizeHandle: React.FC<{
  type: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  setOverlay: (
    overlayId: number,
    updater: (overlay: Overlay) => Overlay
  ) => void;
  overlay: Overlay;
  alignmentGuides: ReturnType<typeof useAlignmentGuides>;
  allOverlays: Overlay[];
}> = ({ type, setOverlay, overlay, alignmentGuides, allOverlays }) => {
  const scale = useCurrentScale();
  const { maxRows } = useEditorContext();
  const size = Math.round(HANDLE_SIZE / scale);
  const borderSize = 1 / scale;

  const sizeStyle: React.CSSProperties = useMemo(() => {
    const zIndex = (maxRows - (overlay.row || 0)) * 10 + 20000;
    return {
      position: "absolute",
      height: Number.isFinite(size) ? size : HANDLE_SIZE,
      width: Number.isFinite(size) ? size : HANDLE_SIZE,
      backgroundColor: "white",
      border: `${borderSize}px solid #3B8BF2`,
      zIndex,
      pointerEvents: "all",
    };
  }, [borderSize, size, overlay.row]);

  const margin = -size / 2 - borderSize;

  const style: React.CSSProperties = useMemo(() => {
    if (type === "top-left") {
      return {
        ...sizeStyle,
        marginLeft: margin,
        marginTop: margin,
        cursor: "nwse-resize",
      };
    }

    if (type === "top-right") {
      return {
        ...sizeStyle,
        marginTop: margin,
        marginRight: margin,
        right: 0,
        cursor: "nesw-resize",
      };
    }

    if (type === "bottom-left") {
      return {
        ...sizeStyle,
        marginBottom: margin,
        marginLeft: margin,
        bottom: 0,
        cursor: "nesw-resize",
      };
    }

    if (type === "bottom-right") {
      return {
        ...sizeStyle,
        marginBottom: margin,
        marginRight: margin,
        right: 0,
        bottom: 0,
        cursor: "nwse-resize",
      };
    }

    throw new Error("Unknown type: " + JSON.stringify(type));
  }, [margin, sizeStyle, type]);

  const onPointerDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) {
        return;
      }

      const initialX = e.clientX;
      const initialY = e.clientY;

      const onPointerMove = (pointerMoveEvent: PointerEvent) => {
        const offsetX = (pointerMoveEvent.clientX - initialX) / scale;
        const offsetY = (pointerMoveEvent.clientY - initialY) / scale;

        const isLeft = type === "top-left" || type === "bottom-left";
        const isTop = type === "top-left" || type === "top-right";

        // Calculate the intended resize without snapping
        const intendedNewWidth = overlay.width + (isLeft ? -offsetX : offsetX);
        const intendedNewHeight = overlay.height + (isTop ? -offsetY : offsetY);
        const intendedNewLeft = overlay.left + (isLeft ? offsetX : 0);
        const intendedNewTop = overlay.top + (isTop ? offsetY : 0);

        // Create a temporary overlay with the intended size/position for alignment calculations
        const tempOverlay = {
          ...overlay,
          width: Math.max(1, intendedNewWidth),
          height: Math.max(1, intendedNewHeight),
          left: intendedNewLeft,
          top: intendedNewTop,
          isDragging: true,
        };

        // Update alignment guides based on current resize position
        alignmentGuides.updateGuides(tempOverlay, allOverlays);

        // Calculate snap position for the resized overlay
        const snapPosition = alignmentGuides.calculateSnapPosition(tempOverlay, allOverlays);

        setOverlay(overlay.id, (i) => {
          // Start with the intended dimensions
          let finalWidth = Math.max(1, Math.round(intendedNewWidth));
          let finalHeight = Math.max(1, Math.round(intendedNewHeight));
          let finalLeft = Math.round(intendedNewLeft);
          let finalTop = Math.round(intendedNewTop);

          // For resize operations, we need to snap based on which edges are being moved
          // Create the final overlay bounds based on the snapped position
          const snappedOverlay = {
            ...tempOverlay,
            left: snapPosition.left,
            top: snapPosition.top,
          };

          // Apply snapping based on resize handle type
          if (isLeft) {
            // Left edge resize: snap the left edge, adjust width accordingly
            finalLeft = Math.round(snapPosition.left);
            finalWidth = Math.max(1, Math.round((overlay.left + overlay.width) - finalLeft));
          } else {
            // Right edge resize: keep left position, adjust width to reach snap point
            finalLeft = overlay.left;
            finalWidth = Math.max(1, Math.round(snapPosition.left + snappedOverlay.width - overlay.left));
          }

          if (isTop) {
            // Top edge resize: snap the top edge, adjust height accordingly
            finalTop = Math.round(snapPosition.top);
            finalHeight = Math.max(1, Math.round((overlay.top + overlay.height) - finalTop));
          } else {
            // Bottom edge resize: keep top position, adjust height to reach snap point
            finalTop = overlay.top;
            finalHeight = Math.max(1, Math.round(snapPosition.top + snappedOverlay.height - overlay.top));
          }

          return {
            ...i,
            width: finalWidth,
            height: finalHeight,
            left: finalLeft,
            top: finalTop,
            isDragging: true,
          };
        });
      };

      const onPointerUp = () => {
        // Clear alignment guides when resizing ends
        alignmentGuides.clearGuides();
        
        setOverlay(overlay.id, (i) => {
          return {
            ...i,
            isDragging: false,
          };
        });
        window.removeEventListener("pointermove", onPointerMove);
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerup", onPointerUp, {
        once: true,
      });
    },
    [overlay, scale, setOverlay, type, alignmentGuides, allOverlays]
  );

  if (overlay.type === OverlayType.SOUND) {
    return null;
  }

  return <div onPointerDown={onPointerDown} style={style} />;
};
