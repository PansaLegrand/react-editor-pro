import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { Card, CardContent } from "../ui/card";
import { Trash2, RefreshCw, Download, FileVideo2, Loader2 } from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { getAllAutosaves, clearAutosave } from "../../utils/general/indexdb-helper";
import { useEditorContext } from "../../contexts/editor-context";

interface SaveRecord {
  id: string;
  editorState: any;
  timestamp: number;
}

/**
 * Save History Component
 * 
 * Displays a simplified table of autosave records from IndexedDB
 */
export const SaveHistory: React.FC = () => {
  const [saveRecords, setSaveRecords] = useState<SaveRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Get context functions to restore state
  const { setOverlays, setAspectRatio, setPlaybackRate } = useEditorContext();

  const loadSaveHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const records = await getAllAutosaves();
      setSaveRecords(records);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load save history');
      console.error('Error loading save history:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSave = async (record: SaveRecord) => {
    try {
      const { editorState } = record;
      
      // Apply the loaded state to the editor
      if (editorState.overlays && setOverlays) {
        setOverlays(editorState.overlays);
      }
      if (editorState.aspectRatio && setAspectRatio) {
        setAspectRatio(editorState.aspectRatio);
      }
      if (editorState.playbackRate && setPlaybackRate) {
        setPlaybackRate(editorState.playbackRate);
      }
      
      console.log('Loaded save from:', new Date(record.timestamp));
    } catch (err) {
      console.error('Error loading save:', err);
      setError('Failed to load save');
    }
  };

  const deleteSave = async (projectId: string) => {
    try {
      await clearAutosave(projectId);
      await loadSaveHistory();
    } catch (err) {
      console.error('Error deleting save:', err);
      setError('Failed to delete save');
    }
  };

  const clearAllSaves = async () => {
    try {
      await Promise.all(saveRecords.map(record => clearAutosave(record.id)));
      await loadSaveHistory();
    } catch (err) {
      console.error('Error clearing all saves:', err);
      setError('Failed to clear all saves');
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    // For recent saves, use relative time
    if (diffInHours < 24) {
      return formatDistanceToNow(date, { addSuffix: true });
    }
    
    // For older saves, use formatted date
    return format(date, 'MMM d, h:mm a');
  };

  // Load save history on component mount
  useEffect(() => {
    loadSaveHistory();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-light">Save History</h3>
        <div className="flex items-center gap-1">
          {saveRecords.length > 0 && (
            <Button
              onClick={clearAllSaves}
              variant="ghost"
              size="sm"
              disabled={loading}
              className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive"
              title="Clear all saves"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          )}
          <Button
            onClick={loadSaveHistory}
            variant="ghost"
            size="sm"
            disabled={loading}
            className="h-6 w-6 p-0"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-3">
            <div className="text-xs text-destructive">
              {error}
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            Loading saves...
          </div>
        </div>
      ) : saveRecords.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center text-center space-y-2">
              <FileVideo2 className="h-8 w-8 text-muted-foreground/50" />
              <div className="text-xs text-muted-foreground">
                No save history found
              </div>
              <div className="text-xs text-muted-foreground/70">
                Your autosaved projects will appear here
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-48">
          <div className="rounded border">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-2 font-medium">Overlays</th>
                  <th className="text-left p-2 font-medium">Aspect</th>
                  <th className="text-left p-2 font-medium">Time</th>
                  <th className="text-right p-2 font-medium w-16">Actions</th>
                </tr>
              </thead>
              <tbody>
                {saveRecords.map((record) => (
                  <tr key={`${record.id}-${record.timestamp}`} className="border-b hover:bg-muted/30">
                    <td className="p-2">
                      {record.editorState.overlays?.length || 0}
                    </td>
                    <td className="p-2">
                      {record.editorState.aspectRatio || 'Unknown'}
                    </td>
                    <td className="p-2 text-muted-foreground">
                      {formatTimestamp(record.timestamp)}
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-1 justify-end">
                        <Button
                          onClick={() => loadSave(record)}
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0 hover:bg-primary/10 hover:text-primary"
                          title="Load this save"
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                        <Button
                          onClick={() => deleteSave(record.id)}
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0 hover:bg-destructive/10 hover:text-destructive"
                          title="Delete this save"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollArea>
      )}
    </div>
  );
}; 