import React from 'react';
import { Overlay, OverlayType } from '../../../../types';
import { TimelineTrack } from '../../../advanced-timeline/types';
import useTimelineStore from '../../../advanced-timeline/stores/use-timeline-store';

import { useTimelineTransforms } from './use-timeline-transforms';
import { FPS } from '@/app/constants';

interface UseTimelineHandlersProps {
  overlays: Overlay[];
  playerRef: React.RefObject<any>;
  setSelectedOverlayId: (id: number | null) => void;
  setSelectedOverlayIds: (ids: number[]) => void;
  deleteOverlay: (id: number) => void;
  duplicateOverlay: (id: number) => void;
  splitOverlay: (id: number, splitFrame: number) => void;
  handleOverlayChange: (overlay: Overlay) => void;
  setOverlays: (overlays: Overlay[]) => void;
  setActivePanel?: (panel: OverlayType) => void; // Add optional callback for setting active panel
}

/**
 * Hook to handle timeline event handlers and state management
 */
export const useTimelineHandlers = ({
  overlays,
  playerRef,
  setSelectedOverlayId,
  setSelectedOverlayIds,
  deleteOverlay,
  duplicateOverlay,
  splitOverlay,
  handleOverlayChange,
  setOverlays,
  setActivePanel,
}: UseTimelineHandlersProps) => {
  const { transformTracksToOverlays } = useTimelineTransforms();
  const { isDragging } = useTimelineStore();
  
  /** Ref to prevent circular updates during drag operations */
  const isUpdatingFromTimelineRef = React.useRef(false);

  // Handler for when timeline tracks change
  const handleTracksChange = React.useCallback((newTracks: TimelineTrack[]) => {
    // Prevent circular updates during drag operations
    if (isDragging) {
      isUpdatingFromTimelineRef.current = true;
    }
    
    const newOverlays = transformTracksToOverlays(newTracks);
    setOverlays(newOverlays);
    
    // Reset flag immediately after update if we were dragging
    if (isDragging) {
      // Use a microtask to reset after React processes the update
      Promise.resolve().then(() => {
        isUpdatingFromTimelineRef.current = false;
      });
    }
  }, [setOverlays, transformTracksToOverlays, isDragging]);

  // Handler for frame changes from timeline
  const handleTimelineFrameChange = React.useCallback((frame: number) => {
    if (playerRef.current) {
      playerRef.current.seekTo(frame);
    }
  }, [playerRef]);

  // Handler for item selection (single item - for backward compatibility)
  const handleItemSelect = React.useCallback((itemId: string) => {
    const overlayId = parseInt(itemId, 10);
    setSelectedOverlayId(overlayId);
    
    // Set the active panel based on the overlay type
    if (setActivePanel) {
      const overlay = overlays.find(o => o.id === overlayId);
      if (overlay) {
        setActivePanel(overlay.type);
      }
    }
  }, [setSelectedOverlayId, setActivePanel, overlays]);

  // Handler for multiselect changes
  const handleSelectedItemsChange = React.useCallback((itemIds: string[]) => {
    const overlayIds = itemIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));
    setSelectedOverlayIds(overlayIds);
    
    // Set the active panel based on the overlay type if a single item is selected
    if (setActivePanel && itemIds.length === 1) {
      const overlayId = overlayIds[0];
      const overlay = overlays.find(o => o.id === overlayId);
      if (overlay) {
        setActivePanel(overlay.type);
      }
    }
  }, [setSelectedOverlayIds, setActivePanel, overlays]);

  // Handler for item deletion
  const handleDeleteItems = React.useCallback((itemIds: string[]) => {
    itemIds.forEach(itemId => {
      const overlayId = parseInt(itemId, 10);
      deleteOverlay(overlayId);
    });
  }, [deleteOverlay]);

  // Handler for item duplication
  const handleDuplicateItems = React.useCallback((itemIds: string[]) => {
    itemIds.forEach(itemId => {
      const overlayId = parseInt(itemId, 10);
      duplicateOverlay(overlayId);
    });
  }, [duplicateOverlay]);

  // Handler for item splitting
  const handleSplitItems = React.useCallback((itemId: string, splitTime: number) => {
    const overlayId = parseInt(itemId, 10);
    const splitFrame = Math.round(splitTime * FPS);
    splitOverlay(overlayId, splitFrame);
  }, [splitOverlay]);

  // Handler for item move
  const handleItemMove = React.useCallback((itemId: string, newStart: number, newEnd: number, newTrackId: string) => {
    const overlayId = parseInt(itemId, 10);
    const overlay = overlays.find(o => o.id === overlayId);
    if (overlay) {
      const newRow = parseInt(newTrackId.replace('track-', ''), 10);
      const updatedOverlay: Overlay = {
        ...overlay,
        from: Math.round(newStart * FPS),
        durationInFrames: Math.round((newEnd - newStart) * FPS),
        row: newRow,
      };
      handleOverlayChange(updatedOverlay);
    }
  }, [overlays, handleOverlayChange]);

  // Handler for item resize
  const handleItemResize = React.useCallback((itemId: string, newStart: number, newEnd: number) => {
    const overlayId = parseInt(itemId, 10);
    const overlay = overlays.find(o => o.id === overlayId);
    if (overlay) {
      const updatedOverlay: Overlay = {
        ...overlay,
        from: Math.round(newStart * FPS),
        durationInFrames: Math.round((newEnd - newStart) * FPS),
      };
      handleOverlayChange(updatedOverlay);
    }
  }, [overlays, handleOverlayChange]);

  return {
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
  };
}; 