import React from "react";
import { Type, Film, Image, Volume2, Sticker } from "lucide-react";
import { OverlayType, Overlay } from "../../types";
import { useEditorContext } from "../../contexts/editor-context";

/**
 * Props for the TimelineItemLabel component
 * @interface TimelineItemLabelProps
 * @property {Overlay} item - The overlay item to display (text, video, image, sound, or caption)
 * @property {boolean} isSelected - Whether the timeline item is currently selected
 */
interface TimelineItemLabelProps {
  item: Overlay;
  isSelected: boolean;
}

/**
 * Component that renders a label for a timeline item, showing its type and content
 * with appropriate styling and icons based on the overlay type.
 *
 * @component
 * @param {TimelineItemLabelProps} props - Component props
 * @returns {JSX.Element} Rendered timeline item label
 */
export const TimelineItemLabel: React.FC<TimelineItemLabelProps> = ({
  item,
  isSelected,
}) => {
  const { disableVideoKeyframes } = useEditorContext();
  /**
   * Returns the appropriate icon component based on the overlay type
   * @param {string} type - The type of overlay
   * @returns {JSX.Element | null} Icon component or null
   */
  const getItemIcon = (type: string) => {
    switch (type) {
      case OverlayType.TEXT:
        return <Type className="w-2 h-2 mr-0.5" />;
      case OverlayType.VIDEO:
        return <Film className="w-2 h-2 mr-0.5" />;
      case OverlayType.IMAGE:
        return <Image className="w-2 h-2 mr-0.5" />;
      case OverlayType.SOUND:
        return <Volume2 className="w-2 h-2 mr-0.5" />;
      case OverlayType.STICKER:
        return <Sticker className="w-2 h-2 mr-0.5" />;
      case OverlayType.CAPTION:
        return <></>;
      default:
        return null;
    }
  };

  /**
   * Determines the label content to display based on the item type and properties
   * - For captions: returns empty string
   * - For text: returns the content string
   * - For media (image/video/sound): returns filename from src or name property
   * - Fallback: returns the item type
   *
   * @returns {string} The label content to display
   */
  const getLabelContent = () => {
    if (item.type === OverlayType.CAPTION) {
      return "";
    }
    if (item.type === OverlayType.TEXT && typeof item.content === "string") {
      return item.content;
    }
    if ("src" in item && item.src) {
      const filename = item.src.split("/").pop() || "";
      return filename.split("?")[0];
    }
    if ("name" in item && item.name) {
      return String(item.name);
    }
    return String(item.type);
  };

  return (
    <div className="absolute inset-0 flex items-center z-20">
      {item.type !== OverlayType.CAPTION &&
        (item.type !== OverlayType.VIDEO || disableVideoKeyframes) && (
          <div
            className={`flex items-center text-[9px] rounded-[2px] px-1.5 py-0.5
        ${isSelected ? "mx-5" : "mx-2"} 
        group-hover:mx-5
        transition-all duration-200 ease-in-out
        ${
          item.type === OverlayType.TEXT
            ? "bg-text-overlay text-text-overlay-foreground"
            : item.type === OverlayType.STICKER
            ? "bg-sticker-overlay text-sticker-overlay-foreground"
            : item.type === OverlayType.SOUND
            ? "bg-audio-overlay text-audio-overlay-foreground"
            : item.type === OverlayType.VIDEO
            ? "bg-video-overlay text-video-overlay-foreground"
            : item.type === OverlayType.IMAGE
            ? "bg-image-overlay text-image-overlay-foreground"
            : "bg-secondary text-foreground"
        }`}
          >
            <div className="flex items-center gap-0.5">
              {getItemIcon(item.type)}
              <span className="capitalize truncate max-w-[100px]">
                {getLabelContent()}
              </span>
            </div>
          </div>
        )}
    </div>
  );
};
