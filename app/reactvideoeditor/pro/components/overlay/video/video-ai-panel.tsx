import React from "react";
import { ClipOverlay, CaptionOverlay, OverlayType } from "../../../types";
import { Button } from "../../ui/button";
import { Wand2, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { useAICaptions } from "../../../hooks/use-ai-captions";
import { useEditorContext } from "../../../contexts/editor-context";
import { useTimelinePositioning } from "../../../hooks/use-timeline-positioning";

/**
 * Props for the VideoAIPanel component
 * @interface VideoAIPanelProps
 * @property {ClipOverlay} localOverlay - The current overlay object containing video settings
 */
interface VideoAIPanelProps {
  localOverlay: ClipOverlay;
}

/**
 * VideoAIPanel Component
 *
 * A panel that provides AI-powered actions for video overlays. Currently includes:
 * - Generate captions from video (placeholder)
 *
 * Future AI features could include:
 * - Auto-generate thumbnails
 * - Scene detection
 * - Content analysis
 * - Smart cropping
 *
 * @component
 * @param {VideoAIPanelProps} props - Component props
 * @returns {JSX.Element} The rendered AI panel
 */
export const VideoAIPanel: React.FC<VideoAIPanelProps> = ({
  localOverlay,
}) => {
  const {
    progress,
    error,
    isProcessing,
    isCompleted,
    isError,
    isServiceReady,
    generateCaptions,
    reset
  } = useAICaptions();

  const {
    overlays,
    currentFrame,
    setOverlays,
    setSelectedOverlayId
  } = useEditorContext();

  const { addAtPlayhead } = useTimelinePositioning();

  const handleGenerateCaptions = async () => {
    if (!localOverlay.src) {
      console.error("No video source available");
      return;
    }

    try {
      const captions = await generateCaptions({
        videoSrc: localOverlay.src,
        language: 'en',
        outputFormat: 'json'
      });

      if (captions && captions.length > 0) {
        // Calculate total duration in frames based on the last caption
        const lastCaption = captions[captions.length - 1];
        const totalDurationMs = lastCaption.endMs + 500; // Add small buffer
        const calculatedDurationInFrames = Math.ceil((totalDurationMs / 1000) * 30); // Assuming 30 FPS

        // Add at playhead position
        const { from, row, updatedOverlays } = addAtPlayhead(
          currentFrame,
          overlays,
          'top'
        );

        // Generate ID
        const newId = updatedOverlays.length > 0 ? Math.max(...updatedOverlays.map((o) => o.id)) + 1 : 0;

        // Create new caption overlay
        const newCaptionOverlay: CaptionOverlay = {
          id: newId,
          type: OverlayType.CAPTION,
          from,
          durationInFrames: calculatedDurationInFrames,
          captions: captions,
          left: 230,
          top: 414,
          width: 833,
          height: 269,
          rotation: 0,
          isDragging: false,
          row,
        };

        // Update overlays with both the shifted overlays and the new overlay in a single operation
        const finalOverlays = [...updatedOverlays, newCaptionOverlay];
        setOverlays(finalOverlays);
        setSelectedOverlayId(newId);
      }
    } catch (error) {
      console.error("Failed to generate captions:", error);
    }
  };

  const getButtonContent = () => {
    if (isProcessing) {
      return (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Generating... {progress !== undefined && `${Math.round(progress)}%`}
        </>
      );
    }
    
    if (isCompleted) {
      return (
        <>
          <CheckCircle className="w-4 h-4 mr-2" />
          Captions Generated!
        </>
      );
    }
    
    if (isError) {
      return (
        <>
          <AlertCircle className="w-4 h-4 mr-2" />
          Try Again
        </>
      );
    }
    
    return (
      <>
        <Wand2 className="w-4 h-4 mr-2" />
        Generate Captions
      </>
    );
  };

  const getButtonVariant = () => {
    if (isCompleted) return "default";
    if (isError) return "destructive";
    return "default";
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <div className="rounded-lg border bg-card transition-all duration-200 hover:bg-accent/50 hover:border-primary/30">
          <div className="p-4">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-extralight text-foreground mb-1">
                  Auto Captions
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed font-extralight">
                  Generate captions from the video&apos;s audio track using AI
                </p>
                {!isServiceReady && (
                  <p className="text-xs text-amber-600 mt-1 font-extralight">
                    AI service not configured. Using demo mode.
                  </p>
                )}
              </div>
              
              {error && (
                <div className="p-2 rounded bg-destructive/10 border border-destructive/20">
                  <p className="text-xs text-destructive font-extralight">{error}</p>
                </div>
              )}
              
              {isProcessing && progress !== undefined && (
                <div className="space-y-1">
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300" 
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground font-extralight">Processing audio...</p>
                </div>
              )}
              
              <div className="flex gap-2">
                <Button
                  onClick={handleGenerateCaptions}
                  variant={getButtonVariant()}
                  size="sm"
                  className="flex-1 justify-center"
                  disabled={isProcessing}
                >
                  {getButtonContent()}
                </Button>
                
                {(isCompleted || isError) && (
                  <Button
                    onClick={reset}
                    variant="outline"
                    size="sm"
                    className="px-3"
                  >
                    Reset
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 
