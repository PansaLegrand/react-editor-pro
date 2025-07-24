import React from "react";
import { Button } from "../../ui/button";
import { Play, Pause } from "lucide-react";
import { StandardAudio } from "../../../types/media-adaptors";

/**
 * Type for audio tracks with source attribution
 */
type AudioWithSource = StandardAudio & {
  _source: string;
  _sourceDisplayName: string;
};

interface SoundCardProps {
  sound: AudioWithSource;
  playingTrack: string | null;
  onTogglePlay: (soundId: string) => void;
  onAddToTimeline: (sound: AudioWithSource) => void;
  showSourceBadge?: boolean;
}

/**
 * SoundCard Component
 *
 * Renders an individual sound card with play controls and metadata.
 * Clicking the card adds the sound to the timeline.
 * Clicking the play button toggles sound preview.
 *
 * @component
 */
const SoundCard: React.FC<SoundCardProps> = ({
  sound,
  playingTrack,
  onTogglePlay,
  onAddToTimeline,
  showSourceBadge = false,
}) => {
  return (
    <div
      onClick={() => onAddToTimeline(sound)}
      className="group flex items-center gap-3 p-3 bg-card rounded-md 
        border border-sidebar-border hover:bg-accent
         duration-150 cursor-pointer relative shadow-sm border-base-300"
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePlay(sound.id);
        }}
        className="h-8 w-8 rounded-full flex-shrink-0"
      >
        {playingTrack === sound.id ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>
      
      <div className="min-w-0 flex-1 pr-2">
        <p className="text-sm font-light text-foreground truncate mb-1">
          {sound.title}
        </p>
        <p className="text-xs text-muted-foreground truncate">
          {sound.artist} • {sound.duration}s
        </p>
      </div>

      {/* Source Attribution Badge - positioned absolutely on the right */}
      {showSourceBadge && (
        <span className="absolute top-2 right-2 text-[10px] px-1 py-0.5 bg-muted text-muted-foreground rounded text-center leading-none">
          {sound._sourceDisplayName}
        </span>
      )}
    </div>
  );
};

export default SoundCard;
export type { AudioWithSource, SoundCardProps }; 