import { useState } from "react";
import { useEditorContext } from "../contexts/editor-context";

/**
 * A custom React hook that manages the number of visible rows in a component.
 * The number of rows is bounded between INITIAL_ROWS and MAX_ROWS.
 *
 * @returns {Object} An object containing:
 *   - visibleRows: The current number of visible rows
 *   - getVisibleRows: Function to get the current visible rows count
 *   - setVisibleRows: Function to directly set the visible rows count
 *   - addRow: Function to increment visible rows (up to MAX_ROWS)
 *   - removeRow: Function to decrement visible rows (down to INITIAL_ROWS)
 */
export const useVisibleRows = () => {
  const { initialRows, maxRows } = useEditorContext();
  const [visibleRows, setVisibleRows] = useState(initialRows);

  /**
   * Increments the number of visible rows by 1, up to maxRows
   */
  const addRow = () => {
    setVisibleRows((current: number) => Math.min(current + 1, maxRows));
  };

  /**
   * Decrements the number of visible rows by 1, down to initialRows
   */
  const removeRow = () => {
    setVisibleRows((current: number) => Math.max(current - 1, initialRows));
  };

  return {
    visibleRows,
    getVisibleRows: () => visibleRows,
    setVisibleRows,
    addRow,
    removeRow,
  };
};
