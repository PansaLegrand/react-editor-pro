import React, { useCallback } from "react";
import { useEditorContext } from "../../../contexts/editor-context";
import { TextOverlay } from "../../../types";
import { debounce } from "../../../utils/general/debounce";
import { TextSettingsPanel } from "./text-settings-panel";
import { TextStylePanel } from "./text-style-panel";
import { UnifiedTabs } from "../shared/unified-tabs";
import { Textarea } from "../../ui/textarea";
import { Separator } from "../../ui/separator";

/**
 * Props for the TextDetails component
 * @interface TextDetailsProps
 * @property {TextOverlay} localOverlay - The local state of the text overlay being edited
 * @property {function} setLocalOverlay - Function to update the local overlay state
 */
interface TextDetailsProps {
  localOverlay: TextOverlay;
  setLocalOverlay: (overlay: TextOverlay) => void;
}

/**
 * TextDetails component provides a UI for editing text overlay properties and styles.
 * It includes a live preview, text editor, and tabbed panels for settings and styling.
 * Changes are debounced to prevent excessive re-renders.
 *
 * @component
 * @param {TextDetailsProps} props - Component props
 * @returns {JSX.Element} Rendered component
 */
export const TextDetails: React.FC<TextDetailsProps> = ({
  localOverlay,
  setLocalOverlay,
}) => {
  const { changeOverlay, selectedOverlayId } = useEditorContext();

  /**
   * Debounced function to update the overlay in the global state
   * Prevents excessive re-renders by waiting 300ms between updates
   */
  const debouncedUpdateOverlay = useCallback(
    debounce((id: number, newOverlay: TextOverlay) => {
      // Only update if the overlay is still selected to prevent race conditions
      if (selectedOverlayId === id) {
        changeOverlay(id, newOverlay);
      }
    }, 300),
    [changeOverlay, selectedOverlayId]
  );

  /**
   * Handles changes to direct overlay properties
   * @param {keyof TextOverlay} field - The field to update
   * @param {string} value - The new value
   */
  const handleInputChange = (field: keyof TextOverlay, value: string) => {
    // Update local state immediately for responsive UI
    setLocalOverlay({ ...localOverlay, [field]: value });

    // Debounce the actual overlay update if an overlay is selected
    if (selectedOverlayId !== null) {
      // Use a function updater to get the latest overlay state
      debouncedUpdateOverlay(selectedOverlayId, {
        ...localOverlay,
        [field]: value,
      } as TextOverlay);
    }
  };

  /**
   * Handles changes to nested style properties
   * @param {keyof TextOverlay["styles"]} field - The style field to update
   * @param {string} value - The new value
   */
  const handleStyleChange = (
    field: keyof TextOverlay["styles"],
    value: string
  ) => {
    console.log(field, value);
    // Update local state immediately for responsive UI
    const updatedLocalOverlay = {
      ...localOverlay,
      styles: { ...localOverlay.styles, [field]: value },
    };
    setLocalOverlay(updatedLocalOverlay);

    // Debounce the actual overlay update if an overlay is selected
    if (selectedOverlayId !== null) {
      // Use the updated local overlay state for consistency
      debouncedUpdateOverlay(selectedOverlayId, updatedLocalOverlay as TextOverlay);
    }
  };

  return (
    <div className="space-y-4">
      {/* Preview and Edit Section */}
      <div className="flex flex-col gap-4 px-2 mt-2">
        {/* Editor */}
        <Textarea
          value={localOverlay.content || ""}
          onChange={(e) => handleInputChange("content", e.target.value)}
          placeholder="Enter your text here..."
          className="w-full min-h-[60px] resize-none [&]:text-sm bg-input border-gray-300"
          spellCheck="false"
        />
      </div>
      <Separator />
      {/* Settings Tabs */}
      <div className="flex flex-col gap-4 px-2">
        <UnifiedTabs
          settingsContent={
            <div className="overflow-y-auto [&_[data-radix-scroll-area-viewport]]:!scrollbar-none">
              <TextSettingsPanel
                localOverlay={localOverlay}
                handleStyleChange={handleStyleChange}
              />
            </div>
          }
          styleContent={
            <div className="overflow-y-auto [&_[data-radix-scroll-area-viewport]]:!scrollbar-none">
              <TextStylePanel
                localOverlay={localOverlay}
                handleInputChange={handleInputChange}
                handleStyleChange={handleStyleChange}
              />
            </div>
          }
        />
      </div>
    </div>
  );
};
