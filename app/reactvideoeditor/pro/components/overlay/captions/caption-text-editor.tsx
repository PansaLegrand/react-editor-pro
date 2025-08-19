import React from "react";
import { Textarea } from "../../ui/textarea";
import { cn } from "../../../utils/general/utils";

interface CaptionTextEditorProps {
  text: string;
  isActive: boolean;
  onChange: (text: string) => void;
  placeholder?: string;
}

export const CaptionTextEditor: React.FC<CaptionTextEditorProps> = ({
  text,
  isActive,
  onChange,
  placeholder = "Enter caption text...",
}) => {
  return (
    <Textarea
      value={text}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "w-full rounded-sm p-2.5 text-sm font-light focus:outline-none resize-none min-h-[60px] transition-all duration-200 placeholder:text-muted-foreground/60",
        isActive
          ? "bg-caption-overlay/5 text-black border-0"
          : "bg-card/50 text-card-foreground/20 border-0 hover:bg-caption-item/5 bg-card"
      )}
      placeholder={placeholder}
      style={{
        height: "auto",
        overflow: "hidden",
      }}
      onInput={(e) => {
        const target = e.target as HTMLTextAreaElement;
        target.style.height = "auto";
        target.style.height = `${target.scrollHeight}px`;
      }}
    />
  );
}; 