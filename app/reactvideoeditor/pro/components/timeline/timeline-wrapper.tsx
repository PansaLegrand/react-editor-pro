import React from "react";
import { useEditorContext } from "../../contexts/editor-context";
import TimelineComponent from "./timeline";

export interface TimelineWrapperProps {
  className?: string;
  style?: React.CSSProperties;
  height?: number;
}

/**
 * Timeline component that automatically connects to ReactVideoEditorProvider context
 * This is the simplified version that users should use directly
 */
export const Timeline: React.FC<TimelineWrapperProps> = ({
  className,
  style
}) => {
  const context = useEditorContext();

  if (!context) {
    throw new Error('Timeline must be used within ReactVideoEditorProvider');
  }

  const {
    overlays,
    selectedOverlayId,
    setSelectedOverlayId,
    currentFrame,
    durationInFrames,
    handleOverlayChange,
    handleTimelineClick,
    deleteOverlay,
    duplicateOverlay,
    splitOverlay,
    setOverlays,
  } = context;

  const handleSetCurrentFrame = (frame: number) => {
    // This would typically update the player position
    // For now, we'll rely on the player ref from context if needed
    console.warn(`Timeline setCurrentFrame not fully implemented, frame set to:${frame}`);
  };

  return (
    <div className={className} style={{  ...style }}>
      <TimelineComponent
        overlays={overlays}
        durationInFrames={durationInFrames}
        selectedOverlayId={selectedOverlayId}
        setSelectedOverlayId={setSelectedOverlayId}
        currentFrame={currentFrame}
        onOverlayChange={handleOverlayChange}
        setCurrentFrame={handleSetCurrentFrame}
        onTimelineClick={handleTimelineClick}
        onOverlayDelete={deleteOverlay}
        onOverlayDuplicate={duplicateOverlay}
        onSplitOverlay={splitOverlay}
        setOverlays={setOverlays}
      />
    </div>
  );
}; 