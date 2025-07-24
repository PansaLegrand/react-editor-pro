import React, { useCallback } from "react";

import { ZoomOut, ZoomIn } from "lucide-react";
import { ZOOM_CONSTRAINTS } from "@/app/constants";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

import { Button } from "../ui/button";
import { Slider } from "../ui/slider";

interface ZoomControlsProps {
  zoomScale: number;
  setZoomScale: (scale: number) => void;
  zoomConstraints?: typeof ZOOM_CONSTRAINTS; // Optional, defaults to constants
}

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  zoomScale,
  setZoomScale,
  zoomConstraints = ZOOM_CONSTRAINTS, // Use default if not provided
}) => {
  const handleSliderChange = useCallback(
    (value: number[]) => {
      setZoomScale(value[0] / 100);
    },
    [setZoomScale]
  );

  const handleZoomOut = () => {
    const newScale = Math.max(
      zoomConstraints.min,
      zoomScale - zoomConstraints.step
    );
    setZoomScale(newScale);
  };

  const handleZoomIn = () => {
    const newScale = Math.min(
      zoomConstraints.max,
      zoomScale + zoomConstraints.step
    );
    setZoomScale(newScale);
  };

  return (
    <div className="hidden sm:flex items-center gap-1 w-40 z-50">
      <TooltipProvider delayDuration={50}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={handleZoomOut}
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              disabled={zoomScale <= zoomConstraints.min}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={5}
            className="bg-popover text-popover-foreground text-xs px-2 py-1 rounded-md z-[9999] border border-border"
            align="center"
          >
            <span>Zoom Out</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Slider
        value={[zoomScale * 100]}
        onValueChange={handleSliderChange}
        min={zoomConstraints.min * 100}
        max={zoomConstraints.max * 100}
        step={zoomConstraints.step * 100}
        className="w-full hover:cursor-pointer"
        aria-label="Timeline Zoom"
      />
      <TooltipProvider delayDuration={50}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={handleZoomIn}
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              disabled={zoomScale >= zoomConstraints.max}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={5}
            className="bg-popover text-popover-foreground text-xs px-2 py-1 rounded-md z-[9999] border border-border"
            align="center"
          >
            <span>Zoom In</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};
