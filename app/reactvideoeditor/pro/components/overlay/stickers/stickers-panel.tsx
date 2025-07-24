import React, { useCallback } from "react";

import { ScrollArea } from "../../ui/scroll-area";
import { useEditorContext } from "../../../contexts/editor-context";
import { Overlay, OverlayType, StickerCategory } from "../../../types";
import {
  templatesByCategory,
  getStickerCategories,
} from "../../../templates/sticker-templates/sticker-helpers";
import { useTimelinePositioning } from "../../../hooks/use-timeline-positioning";
import { useTimeline } from "../../../contexts/timeline-context";
import { useIsMobile } from "../../../hooks/use-mobile";
import { UnifiedTabs } from "../shared/unified-tabs";
import { StickerPreview } from "./sticker-preview";




export function StickersPanel() {
  const { addOverlay, overlays, durationInFrames } = useEditorContext();
  const { findNextAvailablePosition } = useTimelinePositioning();
  const { visibleRows } = useTimeline();
  const stickerCategories = getStickerCategories();
  const isMobile = useIsMobile();

  const handleStickerClick = useCallback(
    (templateId: string) => {
      const template = Object.values(templatesByCategory)
        .flat()
        .find((t) => t.config.id === templateId);

      if (!template) return;

      const { from, row } = findNextAvailablePosition(
        overlays,
        visibleRows,
        durationInFrames
      );

      const newOverlay: Overlay = {
        id: Date.now(),
        type: OverlayType.STICKER,
        content: template.config.id,
        category: template.config.category as StickerCategory,
        durationInFrames: 50,
        from,
        height: 150,
        width: 150,
        left: 0,
        top: 0,
        row,
        isDragging: false,
        rotation: 0,
        styles: {
          opacity: 1,
          zIndex: 1,
          ...template.config.defaultProps?.styles,
        },
      };

      addOverlay(newOverlay);
    },
    [
      addOverlay,
      overlays,
      visibleRows,
      durationInFrames,
      findNextAvailablePosition,
    ]
  );

  const renderStickerContent = (category: string) => (
    <div className="grid grid-cols-2 gap-3 pt-3 pb-3">
      {templatesByCategory[category]?.map((template) => (
        <div
          key={template.config.id}
          className={`
            h-[140px]
            ${template.config.layout === "double" ? "col-span-2" : ""}
          `}
        >
          <StickerPreview
            template={template}
            onClick={() => handleStickerClick(template.config.id)}
          />
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-2 h-full [&_[data-radix-scroll-area-viewport]]:!scrollbar-none">
      <UnifiedTabs
        defaultValue={stickerCategories[0]}
        tabs={stickerCategories.map((category) => ({
          value: category,
          label: category,
          content: (
            <div className="mt-2">
              {isMobile ? (
                renderStickerContent(category)
              ) : (
                <ScrollArea className="h-[calc(100vh-140px)]">
                  {renderStickerContent(category)}
                </ScrollArea>
              )}
            </div>
          ),
        }))}
      />
    </div>
  );
}
