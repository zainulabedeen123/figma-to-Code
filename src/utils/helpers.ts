import { Color, BoundingBox } from '../types/index.js';

/**
 * Convert Figma color to CSS color string
 */
export function figmaColorToCSS(color: Color): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  const a = color.a;

  if (a === 1) {
    return `rgb(${r}, ${g}, ${b})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/**
 * Convert Figma color to hex string
 */
export function figmaColorToHex(color: Color): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Convert pixels to rem units
 */
export function pxToRem(px: number, baseFontSize: number = 16): string {
  return `${(px / baseFontSize).toFixed(3)}rem`;
}

/**
 * Convert Figma node name to valid React component name
 */
export function toComponentName(name: string): string {
  // Remove special characters and spaces, capitalize first letter of each word
  const cleaned = name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  
  const words = cleaned.split(' ');
  const componentName = words
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
  
  // Ensure it starts with a capital letter
  return componentName.charAt(0).toUpperCase() + componentName.slice(1);
}

/**
 * Convert Figma node name to valid file name
 */
export function toFileName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase();
}

/**
 * Convert Figma node name to valid CSS class name
 */
export function toCSSClassName(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing dashes
}

/**
 * Calculate responsive breakpoints based on design width
 */
export function calculateBreakpoints(width: number): Record<string, number> {
  return {
    sm: Math.max(640, width * 0.8),
    md: Math.max(768, width * 0.9),
    lg: Math.max(1024, width),
    xl: Math.max(1280, width * 1.2),
    '2xl': Math.max(1536, width * 1.5),
  };
}

/**
 * Extract Figma file ID from URL
 */
export function extractFigmaFileId(url: string): string | null {
  const patterns = [
    /figma\.com\/file\/([a-zA-Z0-9]+)/,
    /figma\.com\/design\/([a-zA-Z0-9]+)/,
    /figma\.com\/proto\/([a-zA-Z0-9]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

/**
 * Check if a bounding box is valid
 */
export function isValidBoundingBox(box: BoundingBox | undefined): boolean {
  return !!(box && box.width > 0 && box.height > 0);
}

/**
 * Calculate relative position within parent
 */
export function calculateRelativePosition(
  childBox: BoundingBox,
  parentBox: BoundingBox
): { x: number; y: number } {
  return {
    x: childBox.x - parentBox.x,
    y: childBox.y - parentBox.y,
  };
}

/**
 * Determine if an element should be positioned absolutely
 */
export function shouldUseAbsolutePosition(
  element: BoundingBox,
  siblings: BoundingBox[]
): boolean {
  // Check for overlapping elements
  for (const sibling of siblings) {
    if (elementsOverlap(element, sibling)) {
      return true;
    }
  }
  return false;
}

/**
 * Check if two bounding boxes overlap
 */
export function elementsOverlap(box1: BoundingBox, box2: BoundingBox): boolean {
  return !(
    box1.x + box1.width <= box2.x ||
    box2.x + box2.width <= box1.x ||
    box1.y + box1.height <= box2.y ||
    box2.y + box2.height <= box1.y
  );
}

/**
 * Generate unique identifier
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Deep clone object
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }
  
  const cloned = {} as T;
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key]);
    }
  }
  
  return cloned;
}

/**
 * Sanitize string for use in code
 */
export function sanitizeForCode(str: string): string {
  return str
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Format file size in human readable format
 */
export function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}
