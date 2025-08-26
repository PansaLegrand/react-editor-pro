import React from 'react';
import Timeline from '../../advanced-timeline/timeline';
import { TimelineTrack } from '../../advanced-timeline/types';

import { useEditorContext } from '../../../contexts/editor-context';
import { useEditorSidebar } from '../../../contexts/sidebar-context';

import { useTimelineTransforms } from './hooks/use-timeline-transforms';
import { useTimelineHandlers } from './hooks/use-timeline-handlers';
import { FPS } from '@/app/constants';      
import { Overlay } from '../../../types';

interface TimelineSectionProps {
  className?: string;
}

/**
 * TimelineSection Component
 * 
 * Encapsulates all timeline-related logic including:
 * - Data transformation between overlays and timeline tracks
 * - Event handlers for timeline interactions
 * - State management for timeline synchronization
 */
export const TimelineSection: React.FC<TimelineSectionProps> = () => {
  /** State for timeline tracks derived from overlays */
  const [timelineTracks, setTimelineTracks] = React.useState<TimelineTrack[]>([]);
  
  /** Ref to track last processed overlays to prevent unnecessary re-renders */
  const lastProcessedOverlaysRef = React.useRef<Overlay[]>([]);

  /** Get required values from editor context */
  const {
    overlays,
    currentFrame,
    isPlaying,
    playerRef,
    togglePlayPause,
    durationInFrames,
    setSelectedOverlayId,
    selectedOverlayIds,
    setSelectedOverlayIds,
    deleteOverlay,
    duplicateOverlay,
    splitOverlay,
    handleOverlayChange,
    setOverlays,
    // Add playback controls
    playbackRate,
    setPlaybackRate,
    // Add aspect ratio controls
    aspectRatio,
    setAspectRatio,
    // Add timeline height controls
    trackHeight,
    timelineItemHeight,
  } = useEditorContext();

  // Get sidebar context for setting active panel
  const { setActivePanel } = useEditorSidebar();

  // Get transformation functions
  const { transformOverlaysToTracks } = useTimelineTransforms();

  // Get timeline handlers
  const {
    isUpdatingFromTimelineRef,
    handleTracksChange,
    handleTimelineFrameChange,
    handleItemSelect,
    handleSelectedItemsChange,
    handleDeleteItems,
    handleDuplicateItems,
    handleSplitItems,
    handleItemMove,
    handleItemResize,
  } = useTimelineHandlers({
    overlays,
    playerRef,
    setSelectedOverlayId,
    setSelectedOverlayIds,
    deleteOverlay,
    duplicateOverlay,
    splitOverlay,
    handleOverlayChange,
    setOverlays,
    setActivePanel, // Pass the setActivePanel function
  });

  // Update timeline tracks when overlays change (but not during timeline updates)
  React.useEffect(() => {
    if (!isUpdatingFromTimelineRef.current) {
      // Only update if overlays have actually changed (deep comparison of key properties)
      const hasChanged = overlays.length !== lastProcessedOverlaysRef.current.length ||
        overlays.some((overlay, index) => {
          const lastOverlay = lastProcessedOverlaysRef.current[index];
          return !lastOverlay || 
            overlay.id !== lastOverlay.id ||
            overlay.from !== lastOverlay.from ||
            overlay.durationInFrames !== lastOverlay.durationInFrames ||
            overlay.row !== lastOverlay.row ||
            overlay.type !== lastOverlay.type ||
            overlay.width !== lastOverlay.width ||
            overlay.height !== lastOverlay.height ||
            overlay.left !== lastOverlay.left ||
            overlay.top !== lastOverlay.top ||
            overlay.isDragging !== lastOverlay.isDragging;
        });
      
      if (hasChanged) {
        lastProcessedOverlaysRef.current = [...overlays];
        setTimelineTracks(transformOverlaysToTracks(overlays));
      }
    }
  }, [overlays, transformOverlaysToTracks]);

  // Playback control handlers
  const handlePlay = React.useCallback(() => {
    if (!isPlaying) {
      togglePlayPause();
    }
  }, [isPlaying, togglePlayPause]);

  const handlePause = React.useCallback(() => {
    if (isPlaying) {
      togglePlayPause();
    }
  }, [isPlaying, togglePlayPause]);

  return (
      <Timeline
        tracks={timelineTracks}
        totalDuration={durationInFrames / FPS} // Convert frames to seconds
        currentFrame={currentFrame}
        fps={FPS}
        onFrameChange={handleTimelineFrameChange}
        onItemMove={handleItemMove}
        onItemResize={handleItemResize}
        onItemSelect={handleItemSelect}
        onSelectedItemsChange={handleSelectedItemsChange}
        onDeleteItems={handleDeleteItems}
        onDuplicateItems={handleDuplicateItems}
        onSplitItems={handleSplitItems}
        selectedItemIds={selectedOverlayIds.filter((id): id is number => typeof id === 'number' && !isNaN(id)).map((id: number) => id.toString())}
        onTracksChange={handleTracksChange}
        showZoomControls={true}
        showTimelineGuidelines={true}
        enableTrackDrag={true}
        enableMagneticTrack={true}
        enableTrackDelete={true}
        showPlaybackControls={true}
        isPlaying={isPlaying}
        hideItemsOnDrag={true}
        onPlay={handlePlay}
        onPause={handlePause}
        playbackRate={playbackRate}
        setPlaybackRate={setPlaybackRate}
        showUndoRedoControls={true}
        aspectRatio={aspectRatio}
        onAspectRatioChange={setAspectRatio}
        showAspectRatioControls={true}
        trackHeight={trackHeight}
        timelineItemHeight={timelineItemHeight}
      />
  );
}; 