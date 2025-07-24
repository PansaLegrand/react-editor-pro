import { useState, useEffect } from "react";
import { useEditorContext } from "../../../contexts/editor-context";
import { TemplateOverlay } from "../../../types";
import { useMediaAdaptors } from "../../../contexts/media-adaptor-context";
import { TemplateGrid } from "./template-grid";
import { UnifiedTabs } from "../shared/unified-tabs";
import { ApplyTemplateDialog } from "./apply-template-dialog";

/**
 * Type for templates with source attribution
 */
type TemplateWithSource = TemplateOverlay & {
  _source: string;
  _sourceDisplayName: string;
};

export const TemplateOverlayPanel: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateOverlay | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [templates, setTemplates] = useState<TemplateWithSource[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceResults, setSourceResults] = useState<Array<{
    adaptorName: string;
    adaptorDisplayName: string;
    itemCount: number;
    hasMore: boolean;
    error?: string;
  }>>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  
  const { setOverlays, setAspectRatio } = useEditorContext();
  const { getTemplateOverlays, templateAdaptors } = useMediaAdaptors();

  // Load templates on component mount
  useEffect(() => {
    const loadTemplates = async () => {
      if (templateAdaptors.length === 0) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const result = await getTemplateOverlays();
        console.log("Templates loaded:", result.items);
        setTemplates(result.items);
        setSourceResults(result.sourceResults || []);
      } catch (err) {
        console.error("Error loading templates:", err);
        setError(err instanceof Error ? err.message : "Failed to load templates");
      } finally {
        setIsLoading(false);
      }
    };

    loadTemplates();
  }, [getTemplateOverlays, templateAdaptors]);

  const handleApplyTemplate = (template: TemplateOverlay) => {
    // Replace all existing overlays with the template overlays
    const newOverlays = template.overlays.map((overlayTemplate, index) => ({
      ...overlayTemplate,
      // Generate new IDs for each overlay to avoid conflicts
      id: Math.floor(Math.random() * 1000000) + index,
    }));

    // Update the editor's timeline with the new overlays
    setOverlays(newOverlays);
    setConfirmDialogOpen(false);
    if (template.aspectRatio) {
      setAspectRatio(template.aspectRatio);
    }
  };

  const handleSelectTemplate = (template: TemplateOverlay) => {
    setSelectedTemplate(template);
    setConfirmDialogOpen(true);
  };

  // Filter templates based on active tab
  const filteredTemplates = activeTab === "all" 
    ? templates 
    : templates.filter(template => template._source === activeTab);

  return (
    <div 
      className="flex flex-col gap-4 p-2 [&_[data-radix-scroll-area-viewport]]:!scrollbar-none" 
      style={{
        height: 'calc(100vh - 70px)',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}
    >
      {/* Source Tabs */}
      {sourceResults.length > 0 && (
        <div className="flex-shrink-0">
          <UnifiedTabs
            sourceResults={sourceResults}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>
      )}

      {/* Content Area */}
      <div className="overflow-y-auto [&_[data-radix-scroll-area-viewport]]:!scrollbar-none">
        <TemplateGrid
          templates={filteredTemplates}
          isLoading={isLoading}
          hasAdaptors={templateAdaptors.length > 0}
          hasSearched={sourceResults.length > 0}
          activeTab={activeTab}
          sourceResults={sourceResults}
          onTemplateClick={handleSelectTemplate}
          error={error || undefined}
        />
      </div>

      <ApplyTemplateDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        selectedTemplate={selectedTemplate}
        onApplyTemplate={handleApplyTemplate}
      />
    </div>
  );
};
