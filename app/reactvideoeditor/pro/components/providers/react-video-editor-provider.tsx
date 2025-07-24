import React from "react";
import { SidebarProvider as UISidebarProvider } from "../ui/sidebar";
import { EditorProvider } from "./editor-provider";
import { RendererProvider } from "../../contexts/renderer-context";
import { AssetLoadingProvider } from "../../contexts/asset-loading-context";
import { LocalMediaProvider } from "../../contexts/local-media-context";
import { KeyframeProvider } from "../../contexts/keyframe-context";
import { TimelineProvider } from "../../contexts/timeline-context";
import { SidebarProvider as EditorSidebarProvider } from "../../contexts/sidebar-context";
import { MediaAdaptorProvider } from "../../contexts/media-adaptor-context";
import { ThemeProvider } from "../../contexts/theme-context";
import { Overlay } from "../../types";
import { VideoRenderer } from "../../types/renderer";
import { PlayerRef } from "@remotion/player";
import { OverlayAdaptors } from "../../types/overlay-adaptors";
import { CustomTheme } from "../../hooks/use-extended-theme-switcher";

export interface ReactVideoEditorProviderProps {
  children: React.ReactNode;
  projectId: string;
  defaultOverlays?: Overlay[];
  autoSaveInterval?: number;
  fps?: number;
  renderer: VideoRenderer;
  onAutosaveDetected?: (timestamp: number) => void;
  onSaving?: (saving: boolean) => void;
  onSaved?: (timestamp: number) => void;
  sidebarWidth?: string;
  sidebarIconWidth?: string;
  
  // Player Configuration
  playerRef?: React.RefObject<PlayerRef>; // External playerRef for manual control
  
  // API Configuration
  baseUrl?: string;
  
  // NEW: Adaptor Configuration
  adaptors?: OverlayAdaptors;
  
  // Timeline Configuration
  initialRows?: number;
  maxRows?: number;
  
  // Zoom Configuration  
  zoomConstraints?: {
    min: number;
    max: number;
    step: number;
    default: number;
  };
  
  // Snapping Configuration
  snappingConfig?: {
    thresholdFrames: number;
    enableVerticalSnapping: boolean;
  };
  
  // Feature Flags
  disableMobileLayout?: boolean;
  disableVideoKeyframes?: boolean;
  enablePushOnDrag?: boolean;
  
  // Video Dimensions (if not using aspect ratio)
  videoWidth?: number;
  videoHeight?: number;
  
  // Theme Configuration
  /** Array of available custom themes for the theme dropdown */
  availableThemes?: CustomTheme[] | undefined;
  /** Current selected theme */
  selectedTheme?: string | undefined;
  /** Callback when theme is changed */
  onThemeChange?: ((themeId: string) => void) | undefined;
  /** Whether to show the default light/dark themes */
  showDefaultThemes?: boolean | undefined;
  /** Whether to hide the theme toggle dropdown */
  hideThemeToggle?: boolean | undefined;
  /** Default theme to use when theme toggle is hidden */
  defaultTheme?: string | undefined;
}

export const ReactVideoEditorProvider: React.FC<ReactVideoEditorProviderProps> = ({
  children,
  projectId,
  defaultOverlays = [],
  autoSaveInterval = 10000,
  fps = 30,
  renderer,
  onAutosaveDetected,
  onSaving,
  onSaved,
  sidebarWidth = "350px",
  sidebarIconWidth = "3.75rem",
  
  // Player Configuration
  playerRef,
  
  // API Configuration
  baseUrl,
  
  // NEW: Adaptor Configuration
  adaptors,
  
  // Timeline Configuration with defaults
  initialRows = 5,
  maxRows = 8,
  
  // Zoom Configuration with defaults
  zoomConstraints = {
    min: 0.2,
    max: 10,
    step: 0.1,
    default: 1,
  },
  
  // Snapping Configuration with defaults
  snappingConfig = {
    thresholdFrames: 1,
    enableVerticalSnapping: true,
  },
  
  // Feature Flags with defaults
  disableMobileLayout = false,
  disableVideoKeyframes = false,
  enablePushOnDrag = false,
  
  // Video Dimensions with defaults
  videoWidth = 1280,
  videoHeight = 720,
  
  // Theme Configuration with defaults
  availableThemes = [],
  selectedTheme,
  onThemeChange,
  showDefaultThemes = true,
  hideThemeToggle = false,
  defaultTheme = 'light',
}) => {
  return (
    <UISidebarProvider
      style={
        {
          "--sidebar-width": sidebarWidth,
          "--sidebar-width-icon": sidebarIconWidth,
        } as React.CSSProperties
      }
    >
      <RendererProvider config={{ renderer }}>
        <MediaAdaptorProvider adaptors={adaptors || {}}>
          <ThemeProvider config={{
            availableThemes,
            selectedTheme,
            onThemeChange,
            showDefaultThemes,
            hideThemeToggle,
            defaultTheme,
          }}>
            <EditorProvider
              projectId={projectId}
              defaultOverlays={defaultOverlays}
              autoSaveInterval={autoSaveInterval}
              fps={fps}
              {...(onAutosaveDetected && { onAutosaveDetected })}
              {...(onSaving && { onSaving })}
              {...(onSaved && { onSaved })}
              {...(playerRef && { playerRef })}
              {...(baseUrl !== undefined && { baseUrl })}
              initialRows={initialRows}
              maxRows={maxRows}
              zoomConstraints={zoomConstraints}
              snappingConfig={snappingConfig}
              disableMobileLayout={disableMobileLayout}
              disableVideoKeyframes={disableVideoKeyframes}
              enablePushOnDrag={enablePushOnDrag}
              videoWidth={videoWidth}
              videoHeight={videoHeight}
            >
              <AssetLoadingProvider>
                <LocalMediaProvider>
                  <KeyframeProvider>
                    <TimelineProvider>
                      <EditorSidebarProvider>
                        {children}
                      </EditorSidebarProvider>
                    </TimelineProvider>
                  </KeyframeProvider>
                </LocalMediaProvider>
              </AssetLoadingProvider>
            </EditorProvider>
          </ThemeProvider>
        </MediaAdaptorProvider>
      </RendererProvider>
    </UISidebarProvider>
  );
}; 