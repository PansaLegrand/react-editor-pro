import React from "react";

import { useEditorContext } from "../../contexts/editor-context";

import { Button } from "../ui/button";
import { formatDistanceToNow } from "date-fns";
import { clearAutosave } from "../../utils/general/indexdb-helper";

interface AutosaveRecoveryDialogProps {
  /**
   * Project ID of the autosave
   */
  projectId: string;
  /**
   * Timestamp of when the autosave was created
   */
  timestamp: number;
  /**
   * Function to call when user chooses to recover the autosave
   */
  onRecover: () => void;
  /**
   * Function to call when user chooses to discard the autosave
   */
  onDiscard: () => void;
  /**
   * Function to call when dialog is closed
   */
  onClose: () => void;
}

/**
 * Dialog component that prompts the user to recover an autosaved project
 */
export const AutosaveRecoveryDialog: React.FC<AutosaveRecoveryDialogProps> = ({
  projectId,
  timestamp,
  onRecover,
  onDiscard,
  onClose,
}) => {
  const { recoverProject } = useEditorContext();
  
  const relativeTime = formatDistanceToNow(new Date(timestamp), {
    addSuffix: true,
  });

  const handleRecover = async () => {
    try {
      if (recoverProject) {
        await recoverProject();
      }
      await onRecover();
    } finally {
      onClose();
    }
  };

  const handleDiscard = async () => {
    try {
      await clearAutosave(projectId);
      onDiscard();
    } catch (error) {
      console.error("Failed to clear autosave:", error);
    } finally {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-card rounded-lg shadow-lg p-6 max-w-md w-full mx-4 border border-border">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
          <h2 className="text-lg font-light text-foreground">Unsaved Changes Found</h2>
        </div>
        
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            We found an autosaved version of your project from{" "}
            <time
              dateTime={new Date(timestamp).toISOString()}
              className="font-medium"
            >
              {relativeTime}
            </time>{" "}
            ({new Date(timestamp).toLocaleTimeString()})
          </p>
        </div>

        <div className="flex gap-2 justify-end">
          <Button
            variant="ghost"
            onClick={handleDiscard}
            className="text-foreground font-light"
          >
            Discard
          </Button>
          <Button
            variant="default"
            onClick={handleRecover}
            className="font-light"
          >
            Recover Changes
          </Button>
        </div>
      </div>
    </div>
  );
};
