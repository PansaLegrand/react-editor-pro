import React, { useEffect } from "react";
import { useEditorContext } from "../../contexts/editor-context";
import { useTimeline } from "../../contexts/timeline-context";
import { useTimelineShortcuts } from "../../hooks/use-timeline-shortcuts";
import { Separator } from "../ui/separator";
import { TimelineSettingsDropdown } from "./timeline-settings-dropdown";
import { PlaybackControls } from "./playback-controls";
import { ZoomControls } from "./zoom-controls";
import { ResetZoomButton } from "./reset-zoom-button";
import { UndoRedoControls } from "./undo-redo-controls";

/**
 * Props for the TimelineControls component.
 * All props are optional - when not provided, values are automatically retrieved from context
 * @interface TimelineControlsProps
 */
interface TimelineControlsProps {
  /** Indicates whether the timeline is currently playing (overrides context value) */
  isPlaying?: boolean;
  /** Function to toggle between play and pause states (overrides context function) */
  togglePlayPause?: () => void;
  /** The current frame number in the timeline (overrides context value) */
  currentFrame?: number;
  /** The total duration of the timeline in frames (overrides context value) */
  totalDuration?: number;
  /** Function to format frame numbers into a time string (overrides context function) */
  formatTime?: (frames: number) => string;
}

/**
 * TimelineControls component provides video playback controls and aspect ratio selection.
 * This component is fully context-aware and automatically connects to the editor state.
 * 
 * When used within ReactVideoEditorProvider, it automatically:
 * - Gets playback state from context (no manual passing required)
 * - Connects to play/pause functionality
 * - Handles all timeline controls
 * 
 * All props are optional and serve as overrides when custom behavior is needed.
 *
 * @component
 * @param {TimelineControlsProps} props - Component props (all optional)
 * @returns {React.ReactElement} Rendered TimelineControls component
 *
 * @example
 * ```tsx
 * // Automatic mode (recommended)
 * <TimelineControls />
 * 
 * // With custom overrides
 * <TimelineControls
 *   onPlayToggle={customPlayHandler}
 *   customTimeFormat={customFormatter}
 * />
 * ```
 */
export const TimelineControls: React.FC<TimelineControlsProps> = ({
  isPlaying: propIsPlaying,
  togglePlayPause: propTogglePlayPause,
  currentFrame: propCurrentFrame,
  totalDuration: propTotalDuration,
  formatTime: propFormatTime,
}) => {
  // Context - get all values we might need
  const {
    undo,
    redo,
    canUndo,
    canRedo,
    playbackRate,
    setPlaybackRate,
    zoomConstraints,
    // Context values for automatic mode
    isPlaying: contextIsPlaying,
    togglePlayPause: contextTogglePlayPause,
    currentFrame: contextCurrentFrame,
    durationInFrames: contextDurationInFrames,
    formatTime: contextFormatTime,
  } = useEditorContext();

  // Use props if provided, otherwise use context values
  const isPlaying = propIsPlaying ?? contextIsPlaying;
  const togglePlayPause = propTogglePlayPause ?? contextTogglePlayPause;
  const currentFrame = propCurrentFrame ?? contextCurrentFrame;
  const totalDuration = propTotalDuration ?? contextDurationInFrames;
  const formatTime = propFormatTime ?? contextFormatTime;

  const { zoomScale, setZoomScale } = useTimeline();

  // Add this hook to enable shortcuts
  useTimelineShortcuts({
    handlePlayPause: () => {
      togglePlayPause();
    },
    undo,
    redo,
    canUndo,
    canRedo,
    zoomScale,
    setZoomScale,
  });

  // Keep track of previous frame to detect resets
  const prevFrameRef = React.useRef(currentFrame);
  const isPlayingRef = React.useRef(isPlaying);

  useEffect(() => {
    // Only update the ref when isPlaying changes
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    // Only run the check if we're actually playing
    if (isPlayingRef.current) {
      // Detect when frame suddenly drops to 0 from near the end
      if (prevFrameRef.current > totalDuration - 2 && currentFrame === 0) {
        togglePlayPause();
      }
    }

    prevFrameRef.current = currentFrame;
  }, [currentFrame, totalDuration, togglePlayPause]); // Removed isPlaying from dependencies

  return (
    <div className="flex justify-between items-center border-t border-b bg-background/95 px-3 py-3 backdrop-blur-sm">
      {/* Left section: Undo/Redo */}
      <UndoRedoControls
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
      />

      {/* Center section: Playback controls */}
      <PlaybackControls
        isPlaying={isPlaying}
        togglePlayPause={togglePlayPause}
        currentFrame={currentFrame}
        totalDuration={totalDuration}
        formatTime={formatTime}
        playbackRate={playbackRate}
        setPlaybackRate={setPlaybackRate}
      />

      {/* Right section: Zoom controls, Reset Zoom & Settings */}
      <div className="flex items-center gap-3 flex-1 justify-end">
        <ZoomControls
          zoomScale={zoomScale}
          setZoomScale={setZoomScale}
        />

        <ResetZoomButton
          setZoomScale={setZoomScale}
        />

        <Separator orientation="vertical" className="h-7" />

        <TimelineSettingsDropdown />
      </div>
    </div>
  );
};
