import {
  FigmaNode,
  FigmaFile,
  ParsedDesignElement,
  ElementProperties,
  LayoutProperties,
  StylingProperties,
  ContentProperties,
  StyleGuide,
  BoundingBox,
} from '../types/index.js';
import {
  figmaColorToHex,
  figmaColorToCSS,
  pxToRem,
  toComponentName,
  isValidBoundingBox,
  calculateRelativePosition,
  shouldUseAbsolutePosition,
} from '../utils/helpers.js';
import { logger } from '../utils/logger.js';
import { SUPPORTED_FIGMA_NODE_TYPES } from '../config/index.js';

export class DesignParser {
  private figmaFile: FigmaFile;
  private styleGuide: StyleGuide;

  constructor(figmaFile: FigmaFile) {
    this.figmaFile = figmaFile;
    this.styleGuide = this.extractStyleGuide();
  }

  /**
   * Parse the entire Figma file and extract design elements
   */
  parse(): ParsedDesignElement[] {
    logger.info('Starting design parsing...');
    
    const rootElements: ParsedDesignElement[] = [];
    
    // Parse each canvas (page) in the document
    if (this.figmaFile.document.children) {
      for (const canvas of this.figmaFile.document.children) {
        if (canvas.type === 'CANVAS' && canvas.children) {
          for (const frame of canvas.children) {
            if (frame.type === 'FRAME') {
              const parsedElement = this.parseNode(frame);
              if (parsedElement) {
                rootElements.push(parsedElement);
              }
            }
          }
        }
      }
    }

    logger.success(`Parsed ${rootElements.length} root elements`);
    return rootElements;
  }

  /**
   * Parse a single Figma node into a design element
   */
  private parseNode(node: FigmaNode, parentBox?: BoundingBox): ParsedDesignElement | null {
    if (!this.isSupportedNodeType(node.type)) {
      logger.debug(`Skipping unsupported node type: ${node.type}`);
      return null;
    }

    if (node.visible === false) {
      logger.debug(`Skipping invisible node: ${node.name}`);
      return null;
    }

    const elementType = this.determineElementType(node);
    const properties = this.extractElementProperties(node, parentBox);
    const children = this.parseChildren(node);

    const isReusable = this.isReusableComponent(node);
    const element: ParsedDesignElement = {
      id: node.id,
      type: elementType,
      name: node.name,
      properties,
      children,
      isReusable,
      componentName: isReusable ? toComponentName(node.name) : undefined,
    };

    logger.debug(`Parsed element: ${element.name} (${element.type})`);
    return element;
  }

  /**
   * Parse child nodes
   */
  private parseChildren(node: FigmaNode): ParsedDesignElement[] {
    const children: ParsedDesignElement[] = [];
    
    if (node.children) {
      for (const child of node.children) {
        const parsedChild = this.parseNode(child, node.absoluteBoundingBox);
        if (parsedChild) {
          children.push(parsedChild);
        }
      }
    }

    return children;
  }

  /**
   * Determine the element type based on Figma node
   */
  private determineElementType(node: FigmaNode): ParsedDesignElement['type'] {
    switch (node.type) {
      case 'TEXT':
        return 'text';
      case 'RECTANGLE':
      case 'ELLIPSE':
        if (this.hasImageFill(node)) {
          return 'image';
        }
        if (this.looksLikeButton(node)) {
          return 'button';
        }
        return 'container';
      case 'FRAME':
      case 'GROUP':
        if (this.looksLikeInput(node)) {
          return 'input';
        }
        return 'container';
      case 'VECTOR':
      case 'BOOLEAN_OPERATION':
        return 'icon';
      case 'INSTANCE':
      case 'COMPONENT':
        return 'component';
      default:
        return 'container';
    }
  }

  /**
   * Extract element properties from Figma node
   */
  private extractElementProperties(node: FigmaNode, parentBox?: BoundingBox): ElementProperties {
    const layout = this.extractLayoutProperties(node, parentBox);
    const styling = this.extractStylingProperties(node);
    const content = this.extractContentProperties(node);

    return {
      layout,
      styling,
      content,
      interactions: undefined,
    };
  }

  /**
   * Extract layout properties
   */
  private extractLayoutProperties(node: FigmaNode, parentBox?: BoundingBox): LayoutProperties {
    const box = node.absoluteBoundingBox;
    
    if (!isValidBoundingBox(box)) {
      return {
        position: 'relative',
        width: 'auto',
        height: 'auto',
      };
    }

    const width = box!.width;
    const height = box!.height;
    
    // Determine position type
    let position: 'absolute' | 'relative' | 'flex' | 'grid' = 'relative';
    let x: number | undefined;
    let y: number | undefined;

    if (parentBox && isValidBoundingBox(parentBox)) {
      const relativePos = calculateRelativePosition(box!, parentBox);
      x = relativePos.x;
      y = relativePos.y;

      // Check if absolute positioning is needed
      if (shouldUseAbsolutePosition(box!, [])) {
        position = 'absolute';
      }
    }

    // Check for flex/grid layout
    if (node.layoutMode) {
      position = 'flex';
    }

    const layout: LayoutProperties = {
      position,
      width: pxToRem(width),
      height: pxToRem(height),
    };

    if (position === 'absolute' && x !== undefined && y !== undefined) {
      layout.x = x;
      layout.y = y;
    }

    // Add flex properties if applicable
    if (node.layoutMode) {
      layout.flexDirection = node.layoutMode === 'HORIZONTAL' ? 'row' : 'column';
      layout.justifyContent = this.mapFigmaAlignment(node.primaryAxisAlignItems);
      layout.alignItems = this.mapFigmaAlignment(node.counterAxisAlignItems);
      
      if (node.itemSpacing) {
        layout.gap = pxToRem(node.itemSpacing);
      }
    }

    // Add padding
    if (node.paddingLeft || node.paddingRight || node.paddingTop || node.paddingBottom) {
      const padding = [
        pxToRem(node.paddingTop || 0),
        pxToRem(node.paddingRight || 0),
        pxToRem(node.paddingBottom || 0),
        pxToRem(node.paddingLeft || 0),
      ].join(' ');
      layout.padding = padding;
    }

    return layout;
  }

  /**
   * Extract styling properties
   */
  private extractStylingProperties(node: FigmaNode): StylingProperties {
    const styling: StylingProperties = {};

    // Background color
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID' && fill.color) {
        styling.backgroundColor = figmaColorToHex(fill.color);
      }
    }

    // Text styling
    if (node.type === 'TEXT' && node.style) {
      styling.fontFamily = node.style.fontFamily;
      styling.fontSize = pxToRem(node.style.fontSize);
      styling.fontWeight = node.style.fontWeight.toString();
      
      if (node.fills && node.fills[0]?.color) {
        styling.color = figmaColorToHex(node.fills[0].color);
      }
    }

    // Border radius
    if (node.cornerRadius) {
      styling.borderRadius = pxToRem(node.cornerRadius);
    }

    // Border
    if (node.strokes && node.strokes.length > 0 && node.strokeWeight) {
      const stroke = node.strokes[0];
      if (stroke.color) {
        const borderColor = figmaColorToHex(stroke.color);
        styling.border = `${pxToRem(node.strokeWeight)} solid ${borderColor}`;
      }
    }

    // Effects (shadows)
    if (node.effects && node.effects.length > 0) {
      const shadows = node.effects
        .filter(effect => effect.type === 'DROP_SHADOW' && effect.visible)
        .map(effect => {
          const offsetX = pxToRem(effect.offset?.x || 0);
          const offsetY = pxToRem(effect.offset?.y || 0);
          const blur = pxToRem(effect.radius || 0);
          const spread = pxToRem(effect.spread || 0);
          const color = effect.color ? figmaColorToCSS(effect.color) : 'rgba(0,0,0,0.1)';
          return `${offsetX} ${offsetY} ${blur} ${spread} ${color}`;
        });
      
      if (shadows.length > 0) {
        styling.boxShadow = shadows.join(', ');
      }
    }

    // Opacity
    if (node.fills && node.fills[0]?.opacity !== undefined && node.fills[0].opacity < 1) {
      styling.opacity = node.fills[0].opacity;
    }

    return styling;
  }

  /**
   * Extract content properties
   */
  private extractContentProperties(node: FigmaNode): ContentProperties | undefined {
    const content: ContentProperties = {};

    // Text content
    if (node.type === 'TEXT' && node.characters) {
      content.text = node.characters;
    }

    // Image content
    if (this.hasImageFill(node)) {
      content.imageUrl = ''; // Will be populated later with actual image URL
      content.altText = node.name || 'Image';
    }

    // Input placeholder
    if (this.looksLikeInput(node) && node.children) {
      const textChild = node.children.find(child => child.type === 'TEXT');
      if (textChild && textChild.characters) {
        content.placeholder = textChild.characters;
      }
    }

    return Object.keys(content).length > 0 ? content : undefined;
  }

  /**
   * Extract style guide from the Figma file
   */
  private extractStyleGuide(): StyleGuide {
    const colors: Record<string, string> = {};
    const typography: Record<string, any> = {};
    const spacing: Record<string, number> = {};
    const breakpoints: Record<string, number> = {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      '2xl': 1536,
    };

    // Extract colors from styles
    if (this.figmaFile.styles) {
      Object.values(this.figmaFile.styles).forEach(style => {
        if (style.styleType === 'FILL') {
          // Color extraction logic would go here
          // This is simplified for now
        }
      });
    }

    // Extract typography from text nodes
    this.extractTypographyFromNodes(this.figmaFile.document, typography);

    // Extract common spacing values
    this.extractSpacingFromNodes(this.figmaFile.document, spacing);

    return {
      colors,
      typography,
      spacing,
      breakpoints,
    };
  }

  /**
   * Helper methods
   */
  private isSupportedNodeType(type: string): boolean {
    return SUPPORTED_FIGMA_NODE_TYPES.includes(type as any);
  }

  private hasImageFill(node: FigmaNode): boolean {
    return !!(node.fills && node.fills.some(fill => fill.type === 'IMAGE'));
  }

  private looksLikeButton(node: FigmaNode): boolean {
    // Simple heuristic: has background color and text child
    const hasBackground = !!(node.fills && node.fills.length > 0);
    const hasTextChild = !!(node.children && node.children.some(child => child.type === 'TEXT'));
    return hasBackground && hasTextChild && node.name.toLowerCase().includes('button');
  }

  private looksLikeInput(node: FigmaNode): boolean {
    // Simple heuristic: rectangular with border and text
    const hasStroke = !!(node.strokes && node.strokes.length > 0);
    const hasTextChild = !!(node.children && node.children.some(child => child.type === 'TEXT'));
    return hasStroke && hasTextChild && node.name.toLowerCase().includes('input');
  }

  private isReusableComponent(node: FigmaNode): boolean {
    return node.type === 'COMPONENT' || node.type === 'INSTANCE';
  }

  private mapFigmaAlignment(alignment?: string): string {
    switch (alignment) {
      case 'MIN':
        return 'flex-start';
      case 'CENTER':
        return 'center';
      case 'MAX':
        return 'flex-end';
      case 'SPACE_BETWEEN':
        return 'space-between';
      default:
        return 'flex-start';
    }
  }

  private extractTypographyFromNodes(node: FigmaNode, typography: Record<string, any>): void {
    if (node.type === 'TEXT' && node.style) {
      const key = `${node.style.fontFamily}-${node.style.fontSize}-${node.style.fontWeight}`;
      if (!typography[key]) {
        typography[key] = {
          fontFamily: node.style.fontFamily,
          fontSize: node.style.fontSize,
          fontWeight: node.style.fontWeight,
          lineHeight: node.style.lineHeightPx || node.style.fontSize * 1.2,
        };
      }
    }

    if (node.children) {
      node.children.forEach(child => this.extractTypographyFromNodes(child, typography));
    }
  }

  private extractSpacingFromNodes(node: FigmaNode, spacing: Record<string, number>): void {
    if (node.paddingLeft) spacing[`padding-${node.paddingLeft}`] = node.paddingLeft;
    if (node.paddingRight) spacing[`padding-${node.paddingRight}`] = node.paddingRight;
    if (node.paddingTop) spacing[`padding-${node.paddingTop}`] = node.paddingTop;
    if (node.paddingBottom) spacing[`padding-${node.paddingBottom}`] = node.paddingBottom;
    if (node.itemSpacing) spacing[`gap-${node.itemSpacing}`] = node.itemSpacing;

    if (node.children) {
      node.children.forEach(child => this.extractSpacingFromNodes(child, spacing));
    }
  }

  /**
   * Get the extracted style guide
   */
  getStyleGuide(): StyleGuide {
    return this.styleGuide;
  }

  /**
   * Get component hierarchy for better organization
   */
  getComponentHierarchy(elements: ParsedDesignElement[]): Map<string, ParsedDesignElement[]> {
    const hierarchy = new Map<string, ParsedDesignElement[]>();
    
    elements.forEach(element => {
      this.buildHierarchy(element, hierarchy);
    });

    return hierarchy;
  }

  private buildHierarchy(element: ParsedDesignElement, hierarchy: Map<string, ParsedDesignElement[]>): void {
    if (element.isReusable && element.componentName) {
      if (!hierarchy.has(element.componentName)) {
        hierarchy.set(element.componentName, []);
      }
      hierarchy.get(element.componentName)!.push(element);
    }

    element.children.forEach(child => this.buildHierarchy(child, hierarchy));
  }
}
