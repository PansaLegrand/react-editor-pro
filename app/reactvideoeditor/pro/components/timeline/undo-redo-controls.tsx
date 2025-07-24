import React from "react";
import { Button } from "../ui/button";
import { Undo2, Redo2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

interface UndoRedoControlsProps {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const UndoRedoControls: React.FC<UndoRedoControlsProps> = ({
  undo,
  redo,
  canUndo,
  canRedo,
}) => {
  return (
    <div className="flex items-center gap-1 flex-1 justify-start">
      <TooltipProvider delayDuration={50}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={undo}
              disabled={!canUndo}
              size="icon"
              variant="ghost"
              className="h-7 w-7"
            >
              <Undo2 className="h-3.5 w-3.5 text-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={5}
            className="text-xs px-2 py-1 rounded-md z-[9999] border"
            align="start"
          >
            <div className="flex items-center gap-1">
              <span>Undo</span>
              <kbd className="px-1 py-0.5 text-[10px] font-mono">⌘Z</kbd>
            </div>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={redo}
              disabled={!canRedo}
              size="icon"
              variant="ghost"
              className="h-7 w-7"
            >
              <Redo2 className="h-3.5 w-3.5 text-foreground" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={5}
            className="text-xs px-2 py-1 rounded-md z-[9999] border"
            align="start"
          >
            <div className="flex items-center gap-1">
              <span>Redo</span>
              <kbd className="px-1 py-0.5 text-[10px] font-mono">⌘Y</kbd>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}; 