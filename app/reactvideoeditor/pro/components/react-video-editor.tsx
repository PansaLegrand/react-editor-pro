import React, { useState } from "react";

import { DefaultSidebar } from "./shared/default-sidebar";
import { SidebarInset } from "./ui/sidebar";
import { Editor } from "./core/editor";
import { AutosaveManager } from "./autosave/autosave-manager";
import { OverlayType } from "../types";
import { CustomTheme } from "../hooks/use-extended-theme-switcher";
import { ReactVideoEditorProvider, ReactVideoEditorProviderProps } from "./providers/react-video-editor-provider";

export interface ReactVideoEditorProps extends Omit<ReactVideoEditorProviderProps, 'children'> {
  showSidebar?: boolean;
  showAutosaveStatus?: boolean;
  enableAutosaveRecovery?: boolean;
  className?: string;
  customSidebar?: React.ReactNode;
  /** Custom logo element for the default sidebar header */
  sidebarLogo?: React.ReactNode;
  /** Footer text for the default sidebar (ignored if customSidebar is provided) */
  sidebarFooterText?: string;
  /** Array of overlay types to disable/hide from the sidebar (ignored if customSidebar is provided) */
  disabledPanels?: OverlayType[];
  /** Whether to show icon titles in the sidebar (ignored if customSidebar is provided) */
  showIconTitles?: boolean;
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

export const ReactVideoEditor: React.FC<ReactVideoEditorProps> = ({
  showSidebar = true,
  showAutosaveStatus = true,
  enableAutosaveRecovery = true,
  className,
  customSidebar,
  sidebarLogo,
  sidebarFooterText,
  disabledPanels,
  showIconTitles = true,
  availableThemes = [],
  selectedTheme,
  onThemeChange,
  showDefaultThemes = true,
  hideThemeToggle = false,
  defaultTheme = 'light',
  onAutosaveDetected,
  onSaving,
  onSaved,
  ...providerProps
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaveTime, setLastSaveTime] = useState<number | null>(null);
  const [showRecoveryDialog, setShowRecoveryDialog] = useState(false);
  const [autosaveTimestamp, setAutosaveTimestamp] = useState<number | null>(null);

  const handleAutosaveDetected = (timestamp: number) => {
    setAutosaveTimestamp(timestamp);
    setShowRecoveryDialog(true);
    onAutosaveDetected?.(timestamp);
  };

  const handleSaving = (saving: boolean) => {
    setIsSaving(saving);
    onSaving?.(saving);
  };

  const handleSaved = (timestamp: number) => {
    setLastSaveTime(timestamp);
    onSaved?.(timestamp);
  };

  const handleRecoverAutosave = async () => {
    setShowRecoveryDialog(false);
  };

  const handleDiscardAutosave = () => {
    setShowRecoveryDialog(false);
    setAutosaveTimestamp(null);
  };

  return (
    <ReactVideoEditorProvider
      {...providerProps}
      onAutosaveDetected={handleAutosaveDetected}
      onSaving={handleSaving}
      onSaved={handleSaved}
    >
      {showSidebar && (customSidebar || <DefaultSidebar logo={sidebarLogo} footerText={sidebarFooterText || "RVE"} disabledPanels={disabledPanels || []} showIconTitles={showIconTitles} />)}
      <SidebarInset className={className}>
        <Editor 
          availableThemes={availableThemes}
          selectedTheme={selectedTheme}
          onThemeChange={onThemeChange}
          showDefaultThemes={showDefaultThemes}
          hideThemeToggle={hideThemeToggle}
          defaultTheme={defaultTheme}
        />
      </SidebarInset>

      <AutosaveManager
        projectId={providerProps.projectId}
        showStatus={showAutosaveStatus}
        enableRecovery={enableAutosaveRecovery}
        isSaving={isSaving}
        lastSaveTime={lastSaveTime}
        showRecoveryDialog={showRecoveryDialog}
        autosaveTimestamp={autosaveTimestamp}
        onRecover={handleRecoverAutosave}
        onDiscard={handleDiscardAutosave}
        onRecoveryDialogClose={() => setShowRecoveryDialog(false)}
      />
      
    </ReactVideoEditorProvider>
  );
}; 