import React from 'react';
import { AutosaveStatus } from './autosave-status';
import { AutosaveRecoveryDialog } from './autosave-recovery-dialog';

interface AutosaveManagerProps {
  /**
   * Project ID for autosave operations
   */
  projectId: string;
  /**
   * Whether to show the autosave status indicator
   */
  showStatus?: boolean;
  /**
   * Whether to enable autosave recovery functionality
   */
  enableRecovery?: boolean;
  /**
   * Whether an autosave is currently in progress
   */
  isSaving?: boolean;
  /**
   * Timestamp of the last successful save
   */
  lastSaveTime?: number | null;
  /**
   * Whether to show the recovery dialog
   */
  showRecoveryDialog?: boolean;
  /**
   * Timestamp of the autosave to recover
   */
  autosaveTimestamp?: number | null;
  /**
   * Callback when user chooses to recover autosave
   */
  onRecover?: () => void;
  /**
   * Callback when user chooses to discard autosave
   */
  onDiscard?: () => void;
  /**
   * Callback when recovery dialog is closed
   */
  onRecoveryDialogClose?: () => void;
}

/**
 * Manages the rendering of autosave-related UI components
 */
export const AutosaveManager: React.FC<AutosaveManagerProps> = ({
  projectId,
  showStatus = true,
  enableRecovery = true,
  isSaving = false,
  lastSaveTime,
  showRecoveryDialog = false,
  autosaveTimestamp,
  onRecover,
  onDiscard,
  onRecoveryDialogClose,
}) => {
  return (
    <>
      {showStatus && (
        <AutosaveStatus
          isSaving={isSaving}
          lastSaveTime={lastSaveTime || null}
        />
      )}

      {enableRecovery && showRecoveryDialog && autosaveTimestamp && (
        <AutosaveRecoveryDialog
          projectId={projectId}
          timestamp={autosaveTimestamp}
          onRecover={onRecover || (() => {})}
          onDiscard={onDiscard || (() => {})}
          onClose={onRecoveryDialogClose || (() => {})}
        />
      )}
    </>
  );
};