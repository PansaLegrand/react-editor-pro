/**
 * TimelineGhostElement Component
 * Renders a visual preview of where an item will be placed during drag operations
 */

import React from "react";

interface TimelineGhostElementProps {
  /** Position from left as percentage */
  left: number;
  /** Width as percentage */
  width: number;
  /** Vertical position information */
  top: number;
  /** Total number of visible rows */
  visibleRows: number;
  /** Current row index where the ghost should appear */
  rowIndex: number;
}

const TimelineGhostElement: React.FC<TimelineGhostElementProps> = ({
  left,
  width,
  top,
  visibleRows,
  rowIndex,
}) => {
  // Only render if this is the correct row for the ghost element
  if (Math.floor(top / (100 / visibleRows)) !== rowIndex) {
    return null;
  }

  return (
    <div
      className="absolute inset-y-[0.9px] rounded-md pointer-events-none"
      style={{
        left: `${left}%`,
        width: `${Math.max(width, 1)}%`,
        zIndex: 50,
      }}
    >
      {/* Dashed background pattern using theme colors */}
      <div
        className="absolute top-0 bottom-0 left-0 right-0 w-full h-full rounded-md"
        style={{ 
          background: `repeating-linear-gradient(
            -45deg,
            hsl(from var(--timeline-ghost) h s l / 0.1),
            hsl(from var(--timeline-ghost) h s l / 0.1) 8px,
            hsl(from var(--timeline-ghost) h s l / 0.2) 8px,
            hsl(from var(--timeline-ghost) h s l / 0.2) 16px
          )`,
          border: "2px solid var(--timeline-ghost)",
        }}
      />
      
      {/* Additional overlay for better visibility using theme color */}
      <div
        className="absolute top-0 bottom-0 left-0 right-0 w-full h-full rounded-md"
        style={{
          backgroundColor: "hsl(from var(--timeline-ghost) h s l / 0.2)"
        }}
      />
    </div>
  );
};

export default TimelineGhostElement; 