import React, { useState } from "react";
import { Button } from "../../ui/button";
import { Textarea } from "../../ui/textarea";
import { useEditorContext } from "../../../contexts/editor-context";
import { useTimelinePositioning } from "../../../hooks/use-timeline-positioning";
import { useTimeline } from "../../../contexts/timeline-context";
import { CaptionOverlay, OverlayType, Caption } from "../../../types";
import { CaptionSettings } from "./caption-settings";
import { Upload } from "lucide-react";

/**
 * Interface for word timing data from uploaded files
 * @interface WordData
 */
interface WordData {
  word: string;
  start: number;
  end: number;
  confidence: number;
}

/**
 * Interface for the structure of uploaded caption files
 * @interface WordsFileData
 */
interface WordsFileData {
  words: WordData[];
}

/**
 * CaptionsOverlayPanel Component
 *
 * @component
 * @description
 * Main interface for managing captions in the video editor.
 * Provides functionality for:
 * - Uploading caption files (.json)
 * - Manual script entry
 * - Caption generation from text
 * - Caption editing and styling
 *
 * The component handles both the initial caption creation process
 * and the management of existing captions through different states
 * and interfaces.
 *
 * Features:
 * - File upload support
 * - Text-to-caption conversion
 * - Automatic timing calculation
 * - Position management in the timeline
 * - Integration with the editor's overlay system
 *
 * @example
 * ```tsx
 * <CaptionsOverlayPanel />
 * ```
 */
export const CaptionsOverlayPanel: React.FC = () => {
  const [script, setScript] = useState("");
  const {
    addOverlay,
    overlays,
    selectedOverlayId,
    durationInFrames,
    changeOverlay,
    currentFrame,
  } = useEditorContext();

  const { findNextAvailablePosition } = useTimelinePositioning();
  const { visibleRows } = useTimeline();
  const [localOverlay, setLocalOverlay] = useState<CaptionOverlay | null>(null);

  React.useEffect(() => {
    if (selectedOverlayId === null) {
      return;
    }

    const selectedOverlay = overlays.find(
      (overlay) => overlay.id === selectedOverlayId
    );

    if (selectedOverlay?.type === OverlayType.CAPTION) {
      setLocalOverlay(selectedOverlay as CaptionOverlay);
    }
  }, [selectedOverlayId, overlays]);

  const generateCaptions = () => {
    const sentences = script
      .split(/[.!?]+/)
      .map((sentence) => sentence.trim())
      .filter((sentence) => sentence.length > 0);

    let currentStartTime = 0;
    const wordsPerMinute = 160;
    const msPerWord = (60 * 1000) / wordsPerMinute;

    const processedCaptions: Caption[] = sentences.map((sentence) => {
      const words = sentence.split(/\s+/);
      const sentenceStartTime = currentStartTime;

      const processedWords = words.map((word, index) => ({
        word,
        startMs: sentenceStartTime + index * msPerWord,
        endMs: sentenceStartTime + (index + 1) * msPerWord,
        confidence: 0.99,
      }));

      const caption: Caption = {
        text: sentence,
        startMs: sentenceStartTime,
        endMs: sentenceStartTime + words.length * msPerWord,
        timestampMs: null,
        confidence: 0.99,
        words: processedWords,
      };

      currentStartTime = caption.endMs + 500;
      return caption;
    });

    // Calculate total duration in frames
    const totalDurationMs = currentStartTime;
    const calculatedDurationInFrames = Math.ceil((totalDurationMs / 1000) * 30);

    const position = findNextAvailablePosition(
      overlays,
      visibleRows,
      durationInFrames
    );

    const newCaptionOverlay: CaptionOverlay = {
      id: Date.now(),
      type: OverlayType.CAPTION,
      from: position.from, // Use the position from findNextAvailablePosition
      durationInFrames: calculatedDurationInFrames,
      captions: processedCaptions,
      left: 230,
      top: 414,
      width: 833,
      height: 269,
      rotation: 0,
      isDragging: false,
      row: position.row,
    };

    addOverlay(newCaptionOverlay);
    setScript("");
  };

  const handleUpdateOverlay = (updatedOverlay: CaptionOverlay) => {
    setLocalOverlay(updatedOverlay);
    changeOverlay(updatedOverlay.id, () => updatedOverlay);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonData = JSON.parse(
          e.target?.result as string
        ) as WordsFileData;

        // Group words into chunks of 5
        const processedCaptions: Caption[] = [];
        for (let i = 0; i < jsonData.words.length; i += 5) {
          const wordChunk = jsonData.words.slice(i, i + 5);
          const startMs = wordChunk[0].start * 1000;
          const endMs = wordChunk[wordChunk.length - 1].end * 1000;

          const captionText = wordChunk.map((w) => w.word).join(" ");

          processedCaptions.push({
            text: captionText,
            startMs,
            endMs,
            timestampMs: null,
            confidence:
              wordChunk.reduce((acc, w) => acc + w.confidence, 0) /
              wordChunk.length,
            words: wordChunk.map((w) => ({
              word: w.word,
              startMs: w.start * 1000,
              endMs: w.end * 1000,
              confidence: w.confidence,
            })),
          });
        }

        // Calculate total duration
        const totalDurationMs =
          processedCaptions[processedCaptions.length - 1].endMs;
        const calculatedDurationInFrames = Math.ceil(
          (totalDurationMs / 1000) * 30
        );

        const position = findNextAvailablePosition(
          overlays,
          visibleRows,
          durationInFrames
        );

        const newCaptionOverlay: CaptionOverlay = {
          id: Date.now(),
          type: OverlayType.CAPTION,
          from: position.from, // Use the position from findNextAvailablePosition
          durationInFrames: calculatedDurationInFrames,
          captions: processedCaptions,
          left: 230,
          top: 414,
          width: 833,
          height: 269,
          rotation: 0,
          isDragging: false,
          row: position.row,
        };

        addOverlay(newCaptionOverlay);
      } catch (error) {
        // If it's not JSON, treat it as plain text
        const text = e.target?.result;
        if (typeof text === "string") {
          setScript(text);
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-4 p-2 h-full [&_[data-radix-scroll-area-viewport]]:!scrollbar-none">
      {!localOverlay ? (
        <>
          <div className="flex-shrink-0 space-y-4">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2 rounded-sm">
                <Button
                  variant="outline"
                  className="w-full border-2 border-dashed border-sidebar-border
                  hover:border-primary/50 bg-muted
                  hover:bg-muted/80 h-28 
                  flex flex-col items-center justify-center gap-3 text-sm group transition-all duration-200"
                  onClick={() =>
                    document.getElementById("file-upload")?.click()
                  }
                >
                  <Upload className="w-4 h-4 text-foreground" />
                  <div className="flex flex-col items-center font-light">
                      <span className="text-foreground">
                        Upload Script File
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">
                        Supported formats: .json
                      </span>
                  </div>
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  accept=".txt,.srt,.vtt,.json"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>

              <div className="relative">
                <div className="absolute inset-x-0 -top-3 flex items-center justify-center">
                  <span
                    className="px-3 py-1 text-xs text-muted-foreground bg-accent 
                  rounded-full border"
                  >
                    or
                  </span>
                </div>
                <div className="pt-2">
                  <Textarea
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="Type or paste your script here..."
                    rows={10}
                    className="bg-input border-gray-300"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                onClick={generateCaptions}
                className="flex-1"
                size={"sm"}
                disabled={!script.trim()}
              >
                Generate Captions
              </Button>
              {script && (
                <Button
                  variant="ghost"
                  className="text-sm"
                  onClick={() => setScript("")}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-hidden">
          <CaptionSettings
            currentFrame={currentFrame}
            localOverlay={localOverlay}
            setLocalOverlay={handleUpdateOverlay}
            startFrame={localOverlay.from}
            captions={localOverlay.captions}
          />
        </div>
      )}
    </div>
  );
};
