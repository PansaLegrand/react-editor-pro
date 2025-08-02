import React, { useState } from "react";
import { AnimationTemplate } from "../../../adaptors/default-animation-adaptors";
import { cn } from "@/lib/utils";


/**
 * AnimationPreviewProps interface defines the required props for the AnimationPreview component
 */
interface AnimationPreviewProps {
  /** Animation template to preview */
  animation: AnimationTemplate;
  /** Whether this animation is currently selected */
  isSelected: boolean;
  /** Callback function triggered when the animation is clicked */
  onClick: () => void;
  /** Animation type - enter or exit */
  animationType?: "enter" | "exit";
}

/**
 * AnimationPreview component displays an interactive preview of an animation effect.
 * Shows a simple visual representation of the animation with pro badge if applicable.
 */
export const AnimationPreview: React.FC<AnimationPreviewProps> = ({
  animation,
  isSelected,
  onClick,
}) => {
  const [isHovering, setIsHovering] = useState(false);

  const getAnimationStyle = () => {
    const styles = animation.enter?.(isHovering ? 40 : 0, 40) || {};
    return {
      ...styles,
      transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
    };
  };

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className={cn(
        "relative aspect-square w-full rounded-sm border p-3 transition-all duration-200 group backdrop-blur-sm flex items-center justify-center overflow-hidden", // Added flex centering
        isSelected
          ? "border-[2.5px] border-primary bg-primary/10 shadow-sm"
          : "hover:border-primary/80 bg-accent hover:bg-primary/10"
      )}
    >
      <div className="flex flex-col items-center justify-center w-full h-full gap-0 sm:gap-3">
        {/* Animation preview circle */}
        <div className="relative h-6 w-6">
          <div
            className={cn(
              "rounded-full border-[2.5px] transition-all duration-500 h-6 mt-1 mb-0",
              isSelected
                ? "border-primary border-[2.5px]"
                : "border-accent-foreground border-[1.5px]"
            )}
            style={{
              opacity: isHovering ? 0 : 0.8,
            }}
          />

          {/* Animated circle with fade in */}
          {animation.name !== "None" && (
            <div
              className="absolute inset-0 top-1 rounded-full border-[2.5px] border-dashed border-primary transition-all duration-500 h-6"
              style={{
                ...getAnimationStyle(),
                opacity: isHovering ? 0.9 : 0,
                boxShadow: isHovering ? "0 0 10px rgba(var(--primary), 0.1)" : "none",
                backgroundColor: isHovering ? "var(--background)" : "transparent",
              }}
            />
          )}
        </div>

        <div className="flex items-center justify-center w-full text-center">
          <p
            className={cn(
              "text-[7px] tracking-wide transition-all duration-200",
              isSelected ? "text-primary" : "text-muted-foreground"
            )}
          >
            {animation.name}
          </p>
        </div>
      </div>
    </button>
  );
};
