import React, { useState, useEffect } from "react";
import { useEditorContext } from "../../../contexts/editor-context";
import { useTimelinePositioning } from "../../../hooks/use-timeline-positioning";
import { OverlayType, TextOverlay } from "../../../types";
import { useTimeline } from "../../../contexts/timeline-context";
import { useMediaAdaptors } from "../../../contexts/media-adaptor-context";
import { AlertCircle } from "lucide-react";
import { UnifiedTabs } from "../shared/unified-tabs";
import { TextOverlayTemplate } from "../../../templates/text-overlay-templates";

/**
 * Type for text templates with source attribution
 */
type TextTemplateWithSource = TextOverlayTemplate & {
  _source: string;
  _sourceDisplayName: string;
};

/**
 * Interface for the SelectTextOverlay component props
 */
interface SelectTextOverlayProps {
  /** Callback function to set the local text overlay state */
  setLocalOverlay: (overlay: TextOverlay) => void;
}

/**
 * SelectTextOverlay Component
 *
 * This component renders text overlay templates organized by source categories in tabs.
 * When a template is selected, it creates a new text overlay with predefined styles
 * and positions it at the next available spot in the timeline.
 *
 * Features:
 * - Displays text overlay templates organized by source categories in tabs
 * - Simple button-based tab interface similar to video overlay panel
 * - Automatically positions new overlays in the timeline
 * - Applies template styles while maintaining consistent base properties
 * - Supports dark/light mode with appropriate styling
 * - Shows template count for each category
 *
 * @component
 */
export const SelectTextOverlay: React.FC<SelectTextOverlayProps> = () => {
  const [textTemplates, setTextTemplates] = useState<TextTemplateWithSource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<string>("all");

  const { getTextTemplates, textAdaptors } = useMediaAdaptors();
  const { addOverlay, overlays, durationInFrames } = useEditorContext();
  const { findNextAvailablePosition } = useTimelinePositioning();
  const { visibleRows } = useTimeline();

  /**
   * Load text templates from adaptors on component mount
   */
  useEffect(() => {
    const loadTextTemplates = async () => {
      if (textAdaptors.length === 0) return;
      
      setIsLoading(true);
      try {
        const results = await getTextTemplates();
        setTextTemplates(results.items);
        setSearchResults(results);
      } catch (error) {
        console.error('Failed to load text templates:', error);
        setTextTemplates([]);
        setSearchResults(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadTextTemplates();
  }, [getTextTemplates, textAdaptors]);

  /**
   * Creates and adds a new text overlay to the editor
   * @param option - The selected template option from text adaptors
   */
  const handleAddOverlay = (option: TextTemplateWithSource) => {
    const { from, row } = findNextAvailablePosition(
      overlays,
      visibleRows,
      durationInFrames
    );

    const newOverlay: TextOverlay = {
      left: 100,
      top: 100,
      width: 300,
      height: 50,
      durationInFrames: 90,
      from,
      id: Date.now(),
      row,
      rotation: 0,
      isDragging: false,
      type: OverlayType.TEXT,
      content: option.content ?? "Testing",
      styles: {
        ...option.styles,
        fontSize: "3rem",
        opacity: 1,
        zIndex: 1,
        transform: "none",
        textAlign: option.styles.textAlign as "left" | "center" | "right",
      },
    };

    addOverlay(newOverlay);
  };

  // Filter templates based on active tab
  const filteredTemplates = activeTab === "all" 
    ? textTemplates 
    : textTemplates.filter(template => template._source === activeTab);

  // Get unique sources for tabs
  const uniqueSources = searchResults?.sourceResults || [];

  return (
    <div className="flex flex-col gap-4 p-2 h-full">
      {/* Source Tabs */}
      {uniqueSources.length > 0 && (
        <div className="flex-shrink-0">
          <UnifiedTabs
            sourceResults={uniqueSources}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>
      )}

      {/* Templates Grid */}
      <div className="overflow-y-auto [&_[data-radix-scroll-area-viewport]]:!scrollbar-none" style={{
        height: 'calc(100vh - 140px)',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}>
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={`skeleton-${index}`}
                className="relative overflow-hidden border-2 bg-accent animate-pulse rounded-md aspect-[16/6]"
              />
            ))}
          </div>
        ) : filteredTemplates.length > 0 ? (
          <div className="grid grid-cols-1 gap-3">
            {filteredTemplates.map((option) => (
              <div
                key={`${option._source}-${option.id}`}
                onClick={() => handleAddOverlay(option)}
                className="group relative overflow-hidden border bg-card rounded-md transition-all duration-200 hover:border-primary/30 cursor-pointer"
              >
                {/* Preview Container */}
                <div className="aspect-[16/6] w-full flex items-center justify-center p-2 pb-12">
                  <div
                    className="text-base transform-gpu transition-transform duration-200 group-hover:scale-102 text-foreground"
                    style={{
                      ...option.styles,
                      fontSize: "1.25rem",
                      padding: option.styles.padding || undefined,
                      fontFamily: undefined,
                      color: undefined,
                    } as React.CSSProperties}
                  >
                    {option.content}
                  </div>
                </div>

                {/* Label */}
                <div className="absolute bottom-0 left-0 right-0 bg-secondary/50 backdrop-blur-[2px] px-3 py-1.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-foreground text-[11px]">
                        {option.name}
                      </div>
                      <div className="text-muted-foreground text-[9px] leading-tight">
                        {option.preview}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : textAdaptors.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground text-center">
            <AlertCircle className="h-8 w-8 mb-2" />
            <p>No text templates available</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground text-center">
            <AlertCircle className="h-8 w-8 mb-2" />
            <p>No text templates found</p>
          </div>
        )}
      </div>
    </div>
  );
};
