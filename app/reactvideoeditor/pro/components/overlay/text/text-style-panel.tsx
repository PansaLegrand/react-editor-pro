import React from "react";
import { TextOverlay } from "../../../types";
import { ToggleGroup, ToggleGroupItem } from "../../ui/toggle-group";
import { AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { Slider } from "../../ui/slider";
import ColorPicker from "react-best-gradient-color-picker";

/**
 * Available font options for text overlays
 */
const fonts = [
  { value: "font-sans", label: "Inter (Sans-serif)" },
  { value: "font-serif", label: "Merriweather (Serif)" },
  { value: "font-mono", label: "Roboto Mono (Monospace)" },
  { value: "font-retro", label: "VT323" },
  { value: "font-league-spartan", label: "League Spartan" },
  { value: "font-bungee-inline", label: "Bungee Inline" },
];

/**
 * Font weight options
 */
const fontWeights = [
  { value: "100", label: "Thin" },
  { value: "200", label: "Extra Light" },
  { value: "300", label: "Light" },
  { value: "400", label: "Regular" },
  { value: "500", label: "Medium" },
  { value: "600", label: "Semi Bold" },
  { value: "700", label: "Bold" },
  { value: "800", label: "Extra Bold" },
  { value: "900", label: "Black" },
];

/**
 * Helper function to normalize font family values for backward compatibility
 * Converts CSS font family names to Tailwind CSS classes
 */
const normalizeFontFamily = (fontFamily: string): string => {
  // Handle CSS font family names (for backward compatibility)
  switch (fontFamily) {
    case "Inter, sans-serif":
      return "font-sans";
    case "Merriweather, serif":
      return "font-serif";
    case "Roboto Mono, monospace":
      return "font-mono";
    case "VT323":
      return "font-retro";
    case "League Spartan":
      return "font-league-spartan";
    case "Bungee Inline":
      return "font-bungee-inline";
    default:
      // If it's already a Tailwind class or unknown, return as-is
      return fontFamily || "font-sans";
  }
};

/**
 * Props for the TextStylePanel component
 * @interface TextStylePanelProps
 * @property {TextOverlay} localOverlay - The current text overlay object containing styles and content
 * @property {Function} handleInputChange - Callback function to handle changes to overlay text content
 * @property {Function} handleStyleChange - Callback function to handle style changes for the text overlay
 */
interface TextStylePanelProps {
  localOverlay: TextOverlay;
  handleInputChange: (field: keyof TextOverlay, value: string) => void;
  handleStyleChange: (field: keyof TextOverlay["styles"], value: any) => void;
}

/**
 * Panel component for managing text overlay styling options
 * Provides controls for typography settings (font family, alignment) and colors (text color, highlight)
 *
 * @component
 * @param {TextStylePanelProps} props - Component props
 * @returns {JSX.Element} A panel with text styling controls
 */
export const TextStylePanel: React.FC<TextStylePanelProps> = ({
  localOverlay,
  handleStyleChange,
}) => {

  return (
    <div className="space-y-2">
      {/* Typography Settings */}
      <div className="space-y-4 rounded-md bg-sidebar p-2.5 border">
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground/50">
              Font Family
            </label>
            <Select
              value={normalizeFontFamily(localOverlay.styles.fontFamily)}
              onValueChange={(value) => handleStyleChange("fontFamily", value)}
            >
              <SelectTrigger className="w-full text-xs text-foreground">
                <SelectValue className="text-foreground" placeholder="Select a font" />
              </SelectTrigger>
              <SelectContent>
                {fonts.map((font) => (
                  <SelectItem
                    key={font.value}
                    value={font.value}
                    className={`${font.value} text-xs`}
                  >
                    {font.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-muted-foreground/50">
              Font Weight
            </label>
            <Select
              value={localOverlay.styles.fontWeight || "400"}
              onValueChange={(value) => handleStyleChange("fontWeight", value)}
            >
              <SelectTrigger className="w-full text-xs text-foreground">
                <SelectValue className="text-foreground" placeholder="Select weight" />
              </SelectTrigger>
              <SelectContent>
                {fontWeights.map((weight) => (
                  <SelectItem
                    key={weight.value}
                    value={weight.value}
                    className="text-xs"
                    style={{ fontWeight: weight.value }}
                  >
                    {weight.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs text-muted-foreground/50">
              Font Size
            </label>
            <span className="text-xs text-muted-foreground">
              {Math.round((localOverlay.styles.fontSizeScale || 1) * 100)}%
            </span>
          </div>
          <Slider
            value={[localOverlay.styles.fontSizeScale || 1]}
            onValueChange={(value) => handleStyleChange("fontSizeScale", value[0])}
            min={0.3}
            max={3}
            step={0.1}
            className="w-full"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-4">
            <label className="text-xs text-muted-foreground/50">Alignment</label>
            <ToggleGroup
              type="single"
              size="sm"
              className="justify-start gap-1 text-foreground"
              value={localOverlay.styles.textAlign || "left"}
              onValueChange={(value) => {
                if (value) handleStyleChange("textAlign", value);
              }}
            >
              <ToggleGroupItem
                value="left"
                aria-label="Align left"
                className="h-10 w-10"
              >
                <AlignLeft className="h-4 w-4 text-foreground" />
              </ToggleGroupItem>
              <ToggleGroupItem
                value="center"
                aria-label="Align center"
                className="h-10 w-10"
              >
                <AlignCenter className="h-4 w-4 text-foreground" />
              </ToggleGroupItem>
              <ToggleGroupItem
                value="right"
                aria-label="Align right"
                className="h-10 w-10"
              >
                <AlignRight className="h-4 w-4 text-foreground" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-2 rounded-md bg-sidebar p-2.5 border">
        <h5 className="text-sm font-light leading-none text-foreground">Colors</h5>

        <div className="grid grid-cols-3 gap-2">
          {!localOverlay.styles.WebkitBackgroundClip ? (
            <>
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">
                  Text Color
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <div
                      className="h-8 w-8 rounded-md border cursor-pointer"
                      style={{ backgroundColor: localOverlay.styles.color }}
                    />
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[330px]"
                    side="right"
                  >
                    <ColorPicker
                      value={localOverlay.styles.color}
                      onChange={(color) => handleStyleChange("color", color)}
                      // hideInputs
                      hideHue
                      hideControls
                      hideColorTypeBtns
                      hideAdvancedSliders
                      hideColorGuide
                      hideInputType
                      height={200}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-muted-foreground">
                  Highlight
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <div
                      className="h-8 w-8 rounded-md border cursor-pointer"
                      style={{
                        backgroundColor: localOverlay.styles.backgroundColor,
                      }}
                    />
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[330px]"
                    side="right"
                  >
                    <ColorPicker
                      value={localOverlay.styles.backgroundColor}
                      onChange={(color) => {
                        handleStyleChange("backgroundColor", color);
                      }}
                      hideInputs
                      hideHue
                      hideControls
                      hideColorTypeBtns
                      hideAdvancedSliders
                      hideColorGuide
                      hideInputType
                      height={200}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </>
          ) : (
            <div className="col-span-3">
              <p className="text-xs text-muted-foreground">
                Color settings are not available for gradient text styles
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
