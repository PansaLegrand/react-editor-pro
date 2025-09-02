/**
 * Generates a CSS clipPath string based on crop parameters
 * @param x - Crop X position as percentage (0-100)
 * @param y - Crop Y position as percentage (0-100) 
 * @param width - Crop width as percentage (0-100)
 * @param height - Crop height as percentage (0-100)
 * @returns CSS clipPath inset string
 */
export const generateClipPath = (
  x: number = 0,
  y: number = 0,
  width: number = 100,
  height: number = 100
): string => {
  // Convert percentages to CSS clipPath inset values
  const top = y;
  const right = 100 - (x + width);
  const bottom = 100 - (y + height);
  const left = x;
  
  return `inset(${top}% ${right}% ${bottom}% ${left}%)`;
}; 