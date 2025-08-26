import React from 'react';
import { format, addSeconds } from 'date-fns';
import { ZoomControls } from './zoom-controls';
import { PlaybackControls } from './playback-controls';
import { SplittingToggle } from './splitting-toggle';
import { UndoRedoControls } from './undo-redo-controls';
import { AspectRatioDropdown } from './aspect-ratio-dropdown';
import { AspectRatio } from '../../../../types';

interface TimelineHeaderProps {
  totalDuration: number;
  currentTime?: number;
  showZoomControls?: boolean;
  zoomScale?: number;
  setZoomScale?: (scale: number) => void;
  // Playback controls
  isPlaying?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  showPlaybackControls?: boolean;
  // Playback speed controls
  playbackRate?: number;
  setPlaybackRate?: (rate: number) => void;
  // Auto-remove empty tracks
  autoRemoveEmptyTracks?: boolean;
  onToggleAutoRemoveEmptyTracks?: (enabled: boolean) => void;
  // Splitting mode
  splittingEnabled?: boolean;
  onToggleSplitting?: (enabled: boolean) => void;
  // Undo/Redo controls
  showUndoRedoControls?: boolean;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  // Aspect ratio controls
  aspectRatio?: AspectRatio;
  onAspectRatioChange?: (ratio: AspectRatio) => void;
  showAspectRatioControls?: boolean;
}

export const TimelineHeader: React.FC<TimelineHeaderProps> = ({
  totalDuration,
  currentTime = 0,
  showZoomControls = false,
  zoomScale,
  setZoomScale,
  isPlaying = false,
  onPlay,
  onPause,
  showPlaybackControls = false,
  playbackRate = 1,
  setPlaybackRate,
  splittingEnabled = false,
  onToggleSplitting,
  showUndoRedoControls = false,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  aspectRatio = "16:9",
  onAspectRatioChange,
  showAspectRatioControls = false,
}) => {
  const formatTime = (timeInSeconds: number) => {
    const date = addSeconds(new Date(0), timeInSeconds);
    return format(date, 'm:ss.SS');
  };

  return (
    <div className="flex justify-between items-center border border-border bg-surface-elevated/95 px-3 py-2.5">
      {/* Left section: Undo/Redo, Auto-remove toggle and Splitting toggle */}
      <div className="flex items-center gap-2 flex-1 justify-start">
        {showUndoRedoControls && onUndo && onRedo && (
          <UndoRedoControls
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={onUndo}
            onRedo={onRedo}
          />
        )}
     
        {onToggleSplitting && (
          <SplittingToggle
            enabled={splittingEnabled}
            onToggle={onToggleSplitting}
          />
        )}
      </div>

      {/* Center section: Playback controls */}
      <div className="flex items-center justify-center gap-2 flex-grow">
        {showPlaybackControls && (
          <PlaybackControls
            isPlaying={isPlaying}
            onPlay={onPlay}
            onPause={onPause}
            currentTime={currentTime}
            totalDuration={totalDuration}
            formatTime={formatTime}
            playbackRate={playbackRate}
            setPlaybackRate={setPlaybackRate}
          />
        )}
      </div>

      {/* Right section: Aspect Ratio, Zoom Controls and Scale Display */}
      <div className="flex items-center gap-3 flex-1 justify-end">
        {showAspectRatioControls && onAspectRatioChange && (
          <AspectRatioDropdown
            aspectRatio={aspectRatio}
            onAspectRatioChange={onAspectRatioChange}
          />
        )}
        {showZoomControls && zoomScale !== undefined && setZoomScale && (
          <ZoomControls
            zoomScale={zoomScale}
            
            setZoomScale={setZoomScale}
          />
        )}
      </div>
    </div>
  );
};