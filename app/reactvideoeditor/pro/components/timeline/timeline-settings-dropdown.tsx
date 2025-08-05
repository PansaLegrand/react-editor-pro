import React from "react";
import { Button } from "../ui/button";
import { Plus, Minus, Settings } from "lucide-react";
import { useEditorContext } from "../../contexts/editor-context";
import { useTimeline } from "../../contexts/timeline-context";
import { useKeyframeContext } from "../../contexts/keyframe-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";

// Types
type AspectRatioOption = "16:9" | "9:16" | "1:1" | "4:5";

interface TimelineSettingsDropdownProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const TimelineSettingsDropdown: React.FC<TimelineSettingsDropdownProps> = ({
  open,
  onOpenChange,
}) => {
  const {
    aspectRatio,
    setAspectRatio,
    deleteOverlaysByRow,
    maxRows,
    initialRows,
    resetOverlays,
    showAlignmentGuides,
    setShowAlignmentGuides,
  } = useEditorContext();

  const { visibleRows, addRow, removeRow } = useTimeline();
  const { clearAllKeyframes } = useKeyframeContext();

  // Internal state for dropdown if not controlled
  const [internalOpen, setInternalOpen] = React.useState(false);
  const dropdownOpen = open ?? internalOpen;
  const setDropdownOpen = onOpenChange ?? setInternalOpen;

  const handleAspectRatioChange = (value: string) => {
    setAspectRatio(value as AspectRatioOption);
  };

  const handleRemoveRow = () => {
    // Delete overlays on the last row before removing it
    deleteOverlaysByRow(visibleRows - 1);
    removeRow();
  };

  const handleReset = () => {
    resetOverlays();
    clearAllKeyframes();
    setDropdownOpen(false);
  };

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
        >
          <Settings className="h-3.5 w-3.5 text-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-60"
        side="top"
        align="end"
        sideOffset={8}
        collisionPadding={16}
        avoidCollisions={false}
      >
        <DropdownMenuLabel className="text-xs font-light">
          Timeline Settings
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Row Controls */}
        <div className="px-2 py-2 space-y-1">
          <Label className="text-xs">
            Rows
          </Label>
          <div className="flex gap-1 pt-1">
            <Button
              onClick={handleRemoveRow}
              disabled={visibleRows <= initialRows}
              size="sm"
              variant="secondary"
              className="flex-1 h-8"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="flex items-center justify-center w-12 text-xs">
              {visibleRows}/{maxRows}
            </span>
            <Button
              onClick={addRow}
              disabled={visibleRows >= maxRows}
              size="sm"
              variant="secondary"
              className="flex-1 h-8"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <DropdownMenuSeparator />

        {/* Aspect Ratio */}
        <div className="px-2 py-2 space-y-1">
          <Label className="text-xs">
            Aspect Ratio
          </Label>
          <div className="grid grid-cols-3 gap-1 pt-1">
            {["16:9", "9:16", "4:5"].map((ratio) => (
              <Button
                key={ratio}
                onClick={() => handleAspectRatioChange(ratio)}
                size="sm"
                variant={aspectRatio === ratio ? "default" : "outline"}
                className={`h-8 transition-colors ${
                  aspectRatio === ratio
                    ? "bg-primary text-primary-foreground border border-primary hover:bg-primary/90"
                    : "bg-card text-primary border border-border hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                {ratio}
              </Button>
            ))}
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* Alignment Guides */}
        <div className="px-2 py-2 space-y-1">
          <div className="flex items-center justify-between">
            <Label className="text-xs">
              Show Alignment Guides
            </Label>
            <Switch
              checked={showAlignmentGuides}
              onCheckedChange={setShowAlignmentGuides}
            />
          </div>
        </div>

        <DropdownMenuSeparator />

        {/* Reset Timeline */}
        <div className="px-2 py-2">
          <Button
            onClick={handleReset}
            variant="outline"
            size="sm"
            className="w-full"
          >
            Reset Timeline
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}; 