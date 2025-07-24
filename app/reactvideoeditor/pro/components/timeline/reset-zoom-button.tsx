import React from "react";
import { Button } from "../ui/button";
import { SquareSquare } from "lucide-react";
import { ZOOM_CONSTRAINTS } from "@/app/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface ResetZoomButtonProps {
  setZoomScale: (scale: number) => void;
}

export const ResetZoomButton: React.FC<ResetZoomButtonProps> = ({
  setZoomScale,
}) => {
  const handleResetZoom = () => {
    setZoomScale(ZOOM_CONSTRAINTS.min);
  };

  return (
    <TooltipProvider delayDuration={50}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={handleResetZoom}
            variant="ghost"
            size="icon"
            className="hidden sm:block h-7 w-7"
          >
            <SquareSquare className="h-3.5 w-3.5 m-auto text-foreground" />
          </Button>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={5}
          className="text-xs px-2 py-1 z-[9999]"
          align="end"
        >
          <span>Reset Zoom</span>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}; 