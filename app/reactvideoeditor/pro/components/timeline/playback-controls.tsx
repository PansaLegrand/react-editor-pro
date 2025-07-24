import React from "react";
import { Button } from "../ui/button";
import { Play, Pause } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "../ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface PlaybackControlsProps {
  isPlaying: boolean;
  togglePlayPause: () => void;
  currentFrame: number;
  totalDuration: number;
  formatTime: (frames: number) => string;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
}

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  togglePlayPause,
  currentFrame,
  totalDuration,
  formatTime,
  playbackRate,
  setPlaybackRate,
}) => {
  const handlePlayPause = () => {
    togglePlayPause();
  };

  return (
    <div className="flex items-center justify-center gap-2 flex-grow">
      {/* Playback Speed Control */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:flex h-7 p-3 text-xs text-foreground border border-border"
          >
            {playbackRate}x
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-[100px]" align="center">
          {[0.25, 0.5, 1, 1.5, 2].map((speed) => (
            <DropdownMenuItem
              key={speed}
              onClick={() => setPlaybackRate(speed)}
              className={`text-xs py-1.5 rounded font-text ${
                playbackRate === speed
                  ? "text-primary font-medium bg-accent"
                  : "text-muted-foreground"
              }`}
            >
              {speed}x
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Play/Pause Button */}
      <TooltipProvider delayDuration={50}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={handlePlayPause}
              size="sm"
              variant="secondary"
              className="h-7"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5 ml-0.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={5}
            className="text-xs px-2 py-1 rounded-md z-[9999]"
            align="center"
          >
            <div className="flex items-center gap-1">
              <span>{isPlaying ? "Pause" : "Play"}</span>
              <kbd className="px-1 py-0.5 text-[10px] font-mono">⌥ Space</kbd>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Time Display */}
      <div className="flex items-center space-x-1">
        <span className="text-xs font-normal text-text-primary tabular-nums">
          {formatTime(currentFrame)}
        </span>
        <span className="text-xs font-light text-muted-foreground">/</span>
        <span className="text-xs font-light text-muted-foreground tabular-nums">
          {formatTime(totalDuration)}
        </span>
      </div>
    </div>
  );
}; 