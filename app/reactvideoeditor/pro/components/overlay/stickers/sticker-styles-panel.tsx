import { useState, useCallback } from "react";
import { Button } from "../../ui/button";
import { Label } from "../../ui/label";
import { Slider } from "../../ui/slider";
import { useEditorContext } from "../../../contexts/editor-context";
import { StickerOverlay } from "../../../types";

interface StickerStylesPanelProps {
  selectedOverlay: StickerOverlay | null;
}

export function StickerStylesPanel({ selectedOverlay }: StickerStylesPanelProps) {
  const { changeOverlay } = useEditorContext();
  const [activeTab, setActiveTab] = useState<"appearance" | "animation" | "effects">("appearance");

  const updateStickerStyle = useCallback(
    (key: string, value: any) => {
      if (!selectedOverlay) return;

      changeOverlay(selectedOverlay.id, (overlay) => ({
        ...overlay,
        styles: {
          ...overlay.styles,
          [key]: value,
        },
      }) as StickerOverlay);
    },
    [selectedOverlay, changeOverlay]
  );

  const updateStickerProperty = useCallback(
    (key: string, value: any) => {
      if (!selectedOverlay) return;

      changeOverlay(selectedOverlay.id, (overlay) => ({
        ...overlay,
        [key]: value,
      }));
    },
    [selectedOverlay, changeOverlay]
  );

  if (!selectedOverlay) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
        <p>Select a sticker to edit its styles</p>
      </div>
    );
  }

  const opacity = selectedOverlay.styles?.opacity ?? 1;
  const scale = selectedOverlay.styles?.scale ?? 1;
  const rotation = selectedOverlay.rotation ?? 0;
  const strokeWidth = selectedOverlay.styles?.strokeWidth ?? 2;

  // Color options for stickers
  const colorOptions = [
    "#000000", "#ffffff", "#3b82f6", "#ef4444", "#10b981", 
    "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"
  ];

  // Filter options
  const filterOptions = [
    { name: "None", value: "none" },
    { name: "Blur", value: "blur(2px)" },
    { name: "Brightness", value: "brightness(1.2)" },
    { name: "Contrast", value: "contrast(1.2)" },
    { name: "Grayscale", value: "grayscale(1)" },
    { name: "Sepia", value: "sepia(1)" },
    { name: "Saturate", value: "saturate(1.5)" },
    { name: "Invert", value: "invert(1)" },
    { name: "Hue Rotate", value: "hue-rotate(90deg)" },
    { name: "Drop Shadow", value: "drop-shadow(2px 2px 4px rgba(0,0,0,0.3))" },
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900/50">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {[
          { id: "appearance", label: "Appearance" },
          { id: "animation", label: "Animation" },
          { id: "effects", label: "Effects" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-blue-500 text-blue-600 dark:text-blue-400"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 space-y-6 overflow-y-auto">
        {activeTab === "appearance" && (
          <>
            {/* Opacity */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Opacity</Label>
              <Slider
                value={[opacity]}
                onValueChange={([value]) => updateStickerStyle("opacity", value)}
                min={0}
                max={1}
                step={0.01}
                className="w-full"
              />
              <div className="text-xs text-gray-500">{Math.round(opacity * 100)}%</div>
            </div>

            {/* Scale */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Scale</Label>
              <Slider
                value={[scale]}
                onValueChange={([value]) => updateStickerStyle("scale", value)}
                min={0.1}
                max={3}
                step={0.1}
                className="w-full"
              />
              <div className="text-xs text-gray-500">{Math.round(scale * 100)}%</div>
            </div>

            {/* Rotation */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Rotation</Label>
              <Slider
                value={[rotation]}
                onValueChange={([value]) => updateStickerProperty("rotation", value)}
                min={0}
                max={360}
                step={1}
                className="w-full"
              />
              <div className="text-xs text-gray-500">{rotation}°</div>
            </div>

            {/* Fill Color */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Fill Color</Label>
              <div className="grid grid-cols-5 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    onClick={() => updateStickerStyle("fill", color)}
                    className={`w-8 h-8 rounded border-2 transition-all ${
                      selectedOverlay.styles?.fill === color
                        ? "border-blue-500 scale-110"
                        : "border-gray-300 dark:border-gray-600 hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Stroke Color */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Stroke Color</Label>
              <div className="grid grid-cols-5 gap-2">
                {colorOptions.map((color) => (
                  <button
                    key={color}
                    onClick={() => updateStickerStyle("stroke", color)}
                    className={`w-8 h-8 rounded border-2 transition-all ${
                      selectedOverlay.styles?.stroke === color
                        ? "border-blue-500 scale-110"
                        : "border-gray-300 dark:border-gray-600 hover:scale-105"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Stroke Width */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Stroke Width</Label>
              <Slider
                value={[strokeWidth]}
                onValueChange={([value]) => updateStickerStyle("strokeWidth", value)}
                min={0}
                max={10}
                step={0.5}
                className="w-full"
              />
              <div className="text-xs text-gray-500">{strokeWidth}px</div>
            </div>
          </>
        )}

        {activeTab === "animation" && (
          <>
            {/* Animation Presets */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Animation Type</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "None", value: undefined },
                  { name: "Fade In", value: { enter: "fadeIn" } },
                  { name: "Slide Up", value: { enter: "slideUp" } },
                  { name: "Scale In", value: { enter: "scaleIn" } },
                  { name: "Bounce In", value: { enter: "bounceIn" } },
                  { name: "Rotate In", value: { enter: "rotateIn" } },
                ].map((animation) => (
                  <Button
                    key={animation.name}
                    variant={
                      JSON.stringify(selectedOverlay.styles?.animation) === 
                      JSON.stringify(animation.value) ? "default" : "outline"
                    }
                    onClick={() => updateStickerStyle("animation", animation.value)}
                    className="text-xs"
                  >
                    {animation.name}
                  </Button>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "effects" && (
          <>
            {/* Filter Effects */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filter Effects</Label>
              <div className="grid grid-cols-1 gap-2">
                {filterOptions.map((filter) => (
                  <Button
                    key={filter.name}
                    variant={
                      selectedOverlay.styles?.filter === filter.value ? "default" : "outline"
                    }
                    onClick={() => updateStickerStyle("filter", filter.value)}
                    className="text-xs justify-start"
                  >
                    {filter.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Reset All Styles */}
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => {
                  changeOverlay(selectedOverlay.id, (overlay) => ({
                    ...overlay,
                    rotation: 0,
                    styles: {
                      opacity: 1,
                      scale: 1,
                      strokeWidth: 2,
                      filter: "none",
                    },
                  }) as StickerOverlay);
                }}
                className="w-full"
              >
                Reset All Styles
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
} 