import { useEditorContext } from "../../../contexts/editor-context";
import { useTimelinePositioning } from "../../../hooks/use-timeline-positioning";
import { useAspectRatio } from "../../../hooks/use-aspect-ratio";
import { useTimeline } from "../../../contexts/timeline-context";
import { Overlay, OverlayType } from "../../../types";
import { LocalMediaGallery } from "./local-media-gallery";

/**
 * LocalMediaPanel Component
 *
 * A panel that allows users to:
 * 1. Upload their own media files (videos, images, audio)
 * 2. View and manage uploaded media files
 * 3. Add uploaded media to the timeline
 */
export const LocalMediaPanel: React.FC = () => {
  const { addOverlay, overlays, durationInFrames } = useEditorContext();
  const { findNextAvailablePosition } = useTimelinePositioning();
  const { getAspectRatioDimensions } = useAspectRatio();
  const { visibleRows } = useTimeline();

  /**
   * Add a media file to the timeline
   */
  const handleAddToTimeline = (file: any) => {
    const { width, height } = getAspectRatioDimensions();
    const { from, row } = findNextAvailablePosition(
      overlays,
      visibleRows,
      durationInFrames
      /**
       * Pass the current playhead position.
       * This way, we can place the new overlay next to the playhead
       * instead of always placing it at the start of the timeline
       * and having to drag it to the playhead.
       */
    );

    let newOverlay: Overlay;

    // Handle both server paths and blob URLs
    let mediaSrc: string;
    if (file.path.startsWith('blob:')) {
      // Direct blob URL - use as-is
      mediaSrc = file.path;
    } else {
      // Server path - convert to use the API route for better content-type handling
      const apiPath = file.path.startsWith('/') ? file.path.substring(1) : file.path;
      mediaSrc = `/api/latest/local-media/serve/${apiPath}`;
    }

    if (file.type === "video") {
      newOverlay = {
        left: 0,
        top: 0,
        width,
        height,
        durationInFrames: file.duration ? Math.round(file.duration * 30) : 200, // Convert seconds to frames (assuming 30fps)
        from,
        id: Date.now(),
        rotation: 0,
        row,
        isDragging: false,
        type: OverlayType.VIDEO,
        content: file.thumbnail || "",
        src: mediaSrc, // Use the API route instead of direct path
        videoStartTime: 0,
        mediaSrcDuration: file.duration, // Set the source media duration in seconds
        styles: {
          opacity: 1,
          zIndex: 100,
          transform: "none",
          objectFit: "fill",
        },
      };
    } else if (file.type === "image") {
      newOverlay = {
        left: 0,
        top: 0,
        width,
        height,
        durationInFrames: 200,
        from,
        id: Date.now(),
        rotation: 0,
        row,
        isDragging: false,
        type: OverlayType.IMAGE,
        src: mediaSrc, // Use the API route instead of direct path
        content: mediaSrc,
        styles: {
          objectFit: "fill",
          animation: {
            enter: "fadeIn",
            exit: "fadeOut",
          },
        },
      };
    } else if (file.type === "audio") {
      newOverlay = {
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        durationInFrames: file.duration ? Math.round(file.duration * 30) : 200,
        from,
        id: Date.now(),
        rotation: 0,
        row,
        isDragging: false,
        type: OverlayType.SOUND,
        content: file.name,
        src: mediaSrc, // Use the API route instead of direct path
        mediaSrcDuration: file.duration, // Set the source media duration in seconds
        styles: {
          volume: 1,
        },
      };
    } else {
      return; // Unsupported file type
    }

    addOverlay(newOverlay);
  };

  return (
    <div className="flex flex-col gap-4 p-2 bg-background h-full">
      <LocalMediaGallery onSelectMedia={handleAddToTimeline} />
    </div>
  );
};

export default LocalMediaPanel;
