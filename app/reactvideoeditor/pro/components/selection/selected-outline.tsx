import React, { useCallback, useMemo } from "react";
import { useCurrentScale } from "remotion";
import { ResizeHandle } from "./resize-handle";
import { Overlay, OverlayType, ClipOverlay, ImageOverlay } from "../../types";
import { RotateHandle } from "./rotate-handle";
import { useAlignmentGuides } from "../../hooks/use-alignment-guides";
import { CropOverlay } from "./crop-overlay";
import { generateClipPath } from "../../utils/crop-utils";
import { useOverlaySelection } from "../../hooks/use-overlay-section";

/**
 * SelectionOutline is a component that renders a draggable, resizable outline around selected overlays.
 * It provides visual feedback and interaction handles for manipulating overlay elements.
 *
 * @component
 * @param {Object} props
 * @param {Overlay} props.overlay - The overlay object containing position, size, and other properties
 * @param {Function} props.changeOverlay - Callback to update overlay properties
 * @param {Function} props.setSelectedOverlayId - Function to update the currently selected overlay
 * @param {number|null} props.selectedOverlayId - ID of the currently selected overlay
 * @param {boolean} props.isDragging - Whether the overlay is currently being dragged
 */
export const SelectionOutline: React.FC<{
  overlay: Overlay;
  changeOverlay: (
    overlayId: number,
    updater: (overlay: Overlay) => Overlay
  ) => void;
  selectedOverlayId: number | null;
  isDragging: boolean;
  alignmentGuides: ReturnType<typeof useAlignmentGuides>;
  allOverlays: Overlay[];
}> = ({
  overlay,
  changeOverlay,
  selectedOverlayId,
  isDragging,
  alignmentGuides,
  allOverlays,
}) => {
  const scale = useCurrentScale();
  const scaledBorder = Math.ceil(1 / scale);

  const [hovered, setHovered] = React.useState(false);

  const onMouseEnter = useCallback(() => {
    setHovered(true);
  }, []);

  const onMouseLeave = useCallback(() => {
    setHovered(false);
  }, []);

  const isSelected = overlay.id === selectedOverlayId;

  // Handler for crop changes - for both video and image overlays
  const handleCropChange = useCallback(
    (property: 'cropX' | 'cropY' | 'cropWidth' | 'cropHeight', value: number) => {
      if (overlay.type === OverlayType.VIDEO) {
        changeOverlay(overlay.id, (o) => {
          const videoOverlay = o as ClipOverlay;
          const updates: Partial<ClipOverlay["styles"]> = {
            [property]: value,
          };
          // Generate clipPath when crop values change
          if (property === 'cropX' || property === 'cropY' || property === 'cropWidth' || property === 'cropHeight') {
            const cropX = property === 'cropX' ? value : (videoOverlay.styles.cropX || 0);
            const cropY = property === 'cropY' ? value : (videoOverlay.styles.cropY || 0);
            const cropWidth = property === 'cropWidth' ? value : (videoOverlay.styles.cropWidth || 100);
            const cropHeight = property === 'cropHeight' ? value : (videoOverlay.styles.cropHeight || 100);
            
            updates.clipPath = generateClipPath(cropX, cropY, cropWidth, cropHeight);
          }
          return {
            ...videoOverlay,
            styles: {
              ...videoOverlay.styles,
              ...updates,
            },
          };
        });
      } else if (overlay.type === OverlayType.IMAGE) {
        changeOverlay(overlay.id, (o) => {
          const imageOverlay = o as ImageOverlay;
          const updates: Partial<ImageOverlay["styles"]> = {
            [property]: value,
          };
          // Generate clipPath when crop values change
          if (property === 'cropX' || property === 'cropY' || property === 'cropWidth' || property === 'cropHeight') {
            const cropX = property === 'cropX' ? value : (imageOverlay.styles.cropX || 0);
            const cropY = property === 'cropY' ? value : (imageOverlay.styles.cropY || 0);
            const cropWidth = property === 'cropWidth' ? value : (imageOverlay.styles.cropWidth || 100);
            const cropHeight = property === 'cropHeight' ? value : (imageOverlay.styles.cropHeight || 100);
            
            updates.clipPath = generateClipPath(cropX, cropY, cropWidth, cropHeight);
          }
          return {
            ...imageOverlay,
            styles: {
              ...imageOverlay.styles,
              ...updates,
            },
          };
        });
      }
    },
    [overlay, changeOverlay]
  );

  const style: React.CSSProperties = useMemo(() => {
    // Selection outlines should match layer stacking
    // But start at 1000 to be above content
    // e.g. row 4 = z-index 960, row 0 = z-index 1000
    const baseZIndex = 1000 - (overlay.row || 0) * 10;

    // Selected items get an additional boost
    const selectionBoost = isSelected ? 1000 : 0;
    const zIndex = baseZIndex + selectionBoost;

    return {
      width: Number.isFinite(overlay.width) ? overlay.width : 0,
      height: Number.isFinite(overlay.height) ? overlay.height : 0,
      left: overlay.left,
      top: overlay.top,
      position: "absolute",
      outline:
        (hovered && !isDragging) || isSelected
          ? `${scaledBorder}px solid var(--primary-500)`
          : undefined,
      transform: `rotate(${overlay.rotation || 0}deg)`,
      transformOrigin: "center center",
      userSelect: "none",
      touchAction: "none",
      zIndex,
      pointerEvents: "all",
      // hovered || isDragging ? "all" : isSelected ? "none" : "all",
      cursor: "pointer",
    };
  }, [overlay, hovered, isDragging, isSelected, scaledBorder]);

  const startDragging = useCallback(
    (e: PointerEvent | React.MouseEvent) => {
      const initialX = e.clientX;
      const initialY = e.clientY;

      const onPointerMove = (pointerMoveEvent: PointerEvent) => {
        const offsetX = (pointerMoveEvent.clientX - initialX) / scale;
        const offsetY = (pointerMoveEvent.clientY - initialY) / scale;
        
        // Calculate the intended position without snapping
        const intendedLeft = overlay.left + offsetX;
        const intendedTop = overlay.top + offsetY;
        
        // Create a temporary overlay with the intended position for alignment calculations
        const tempOverlay = {
          ...overlay,
          left: intendedLeft,
          top: intendedTop,
          isDragging: true,
        };
        
        // Update alignment guides based on current position
        alignmentGuides.updateGuides(tempOverlay, allOverlays);
        
        // Calculate snap position
        const snapPosition = alignmentGuides.calculateSnapPosition(tempOverlay, allOverlays);
        
        changeOverlay(overlay.id, (o) => {
          return {
            ...o,
            left: Math.round(snapPosition.left),
            top: Math.round(snapPosition.top),
            isDragging: true,
          };
        });
      };

      const onPointerUp = () => {
        // Clear alignment guides when dragging ends
        alignmentGuides.clearGuides();
        
        changeOverlay(overlay.id, (o) => {
          return {
            ...o,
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
    [overlay, scale, changeOverlay, alignmentGuides, allOverlays]
  );

  const { handleOverlaySelect } = useOverlaySelection();

  const onPointerDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) {
        return;
      }

      handleOverlaySelect(overlay);
      startDragging(e);
    },
    [overlay, handleOverlaySelect, startDragging]
  );

  if (overlay.type === OverlayType.SOUND) {
    return null;
  }

  return (
    <>
      <div
        onPointerDown={onPointerDown}
        onPointerEnter={onMouseEnter}
        onPointerLeave={onMouseLeave}
        style={style}
      >
        {isSelected ? (
          <>
            <ResizeHandle
              overlay={overlay}
              setOverlay={changeOverlay}
              type="top-left"
              alignmentGuides={alignmentGuides}
              allOverlays={allOverlays}
            />
            <ResizeHandle
              overlay={overlay}
              setOverlay={changeOverlay}
              type="top-right"
              alignmentGuides={alignmentGuides}
              allOverlays={allOverlays}
            />
            <ResizeHandle
              overlay={overlay}
              setOverlay={changeOverlay}
              type="bottom-left"
              alignmentGuides={alignmentGuides}
              allOverlays={allOverlays}
            />
            <ResizeHandle
              overlay={overlay}
              setOverlay={changeOverlay}
              type="bottom-right"
              alignmentGuides={alignmentGuides}
              allOverlays={allOverlays}
            />
            <RotateHandle
              overlay={overlay}
              setOverlay={changeOverlay}
              scale={scale}
            />
            {/* Crop overlay for video and image overlays when crop is enabled */}
            {(overlay.type === OverlayType.VIDEO && (overlay as ClipOverlay).styles.cropEnabled) && (
              <CropOverlay
                overlay={overlay as ClipOverlay}
                onCropChange={handleCropChange}
              />
            )}
            {(overlay.type === OverlayType.IMAGE && (overlay as ImageOverlay).styles.cropEnabled) && (
              <CropOverlay
                overlay={overlay as ImageOverlay}
                onCropChange={handleCropChange}
              />
            )}
          </>
        ) : null}
      </div>
    </>
  );
};
