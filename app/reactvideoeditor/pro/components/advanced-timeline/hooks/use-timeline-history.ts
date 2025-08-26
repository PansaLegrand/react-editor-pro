import { useState, useCallback, useEffect, useRef } from "react";
import { TimelineTrack } from "../types";

interface HistoryState {
  past: TimelineTrack[][];
  present: TimelineTrack[];
  future: TimelineTrack[][];
}

export function useTimelineHistory(
  tracks: TimelineTrack[],
  setTracks: (tracks: TimelineTrack[]) => void,
  onTracksChange?: (tracks: TimelineTrack[]) => void
) {
  const [history, setHistory] = useState<HistoryState>({
    past: [],
    present: tracks,
    future: [],
  });

  // Track if we're in the middle of an undo/redo operation to prevent infinite loops
  const isUndoRedoOperation = useRef(false);
  
  // Track if this is the initial setup to ensure first change is captured
  const isInitialized = useRef(false);

  // Update history when tracks change (but not during undo/redo operations)
  useEffect(() => {
    if (isUndoRedoOperation.current) {
      isUndoRedoOperation.current = false;
      return;
    }

    // Skip the very first initialization, but capture all subsequent changes
    if (!isInitialized.current) {
      isInitialized.current = true;
      return;
    }

    setHistory((prev) => {
      // Always record changes (removed problematic deep equality check)
      return {
        past: [...prev.past, prev.present],
        present: tracks,
        future: [], // Clear future when new action is performed
      };
    });
  }, [tracks]);

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;

      const newPast = prev.past.slice(0, -1);
      const newPresent = prev.past[prev.past.length - 1];

      // Mark that we're performing an undo operation
      isUndoRedoOperation.current = true;

      // Update tracks directly
      setTracks(newPresent);
      onTracksChange?.(newPresent);

      return {
        past: newPast,
        present: newPresent,
        future: [prev.present, ...prev.future],
      };
    });
  }, [setTracks, onTracksChange]);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;

      const newFuture = prev.future.slice(1);
      const newPresent = prev.future[0];

      // Mark that we're performing a redo operation
      isUndoRedoOperation.current = true;

      // Update tracks directly
      setTracks(newPresent);
      onTracksChange?.(newPresent);

      return {
        past: [...prev.past, prev.present],
        present: newPresent,
        future: newFuture,
      };
    });
  }, [setTracks, onTracksChange]);

  const clearHistory = useCallback(() => {
    setHistory({
      past: [],
      present: tracks,
      future: [],
    });
    isInitialized.current = false; // Reset initialization flag
  }, [tracks]);

  return {
    undo,
    redo,
    clearHistory,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
} 