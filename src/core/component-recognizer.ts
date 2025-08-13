import { ParsedDesignElement, ComponentProp } from '../types/index.js';
import { toComponentName } from '../utils/helpers.js';
import { logger } from '../utils/logger.js';

export interface RecognizedComponent {
  name: string;
  type: 'button' | 'input' | 'card' | 'header' | 'navigation' | 'modal' | 'form' | 'list' | 'generic';
  element: ParsedDesignElement;
  props: ComponentProp[];
  variants: RecognizedComponent[];
  complexity: 'simple' | 'medium' | 'complex';
  reusabilityScore: number;
}

export class ComponentRecognizer {
  private recognizedComponents: Map<string, RecognizedComponent> = new Map();
  private componentPatterns: Map<string, RegExp[]> = new Map();

  constructor() {
    this.initializePatterns();
  }

  /**
   * Recognize components from parsed design elements
   */
  recognizeComponents(elements: ParsedDesignElement[]): RecognizedComponent[] {
    logger.info('Starting component recognition...');
    
    const components: RecognizedComponent[] = [];
    
    for (const element of elements) {
      const recognized = this.analyzeElement(element);
      if (recognized) {
        components.push(recognized);
        this.recognizedComponents.set(element.id, recognized);
      }
      
      // Recursively analyze children
      const childComponents = this.recognizeComponents(element.children);
      components.push(...childComponents);
    }

    // Group similar components and identify variants
    const groupedComponents = this.groupSimilarComponents(components);
    
    logger.success(`Recognized ${components.length} components`);
    return groupedComponents;
  }

  /**
   * Analyze a single element to determine if it's a recognizable component
   */
  private analyzeElement(element: ParsedDesignElement): RecognizedComponent | null {
    // Skip simple text or icon elements unless they're part of a larger component
    if (element.type === 'text' || element.type === 'icon') {
      return null;
    }

    const componentType = this.identifyComponentType(element);
    const reusabilityScore = this.calculateReusabilityScore(element);
    
    // Only recognize elements with sufficient complexity or reusability
    if (reusabilityScore < 0.3 && !element.isReusable) {
      return null;
    }

    const componentName = this.generateComponentName(element, componentType);
    const props = this.extractComponentProps(element);
    const complexity = this.assessComplexity(element);

    return {
      name: componentName,
      type: componentType,
      element,
      props,
      variants: [],
      complexity,
      reusabilityScore,
    };
  }

  /**
   * Identify the type of component based on structure and naming
   */
  private identifyComponentType(element: ParsedDesignElement): RecognizedComponent['type'] {
    const name = element.name.toLowerCase();
    const hasText = this.hasTextContent(element);
    const childCount = element.children.length;

    // Button detection
    if (this.matchesPatterns(name, 'button') || 
        (hasText && element.properties.styling.backgroundColor && childCount <= 2)) {
      return 'button';
    }

    // Input detection
    if (this.matchesPatterns(name, 'input') || 
        (element.properties.styling.border && hasText && element.properties.content?.placeholder)) {
      return 'input';
    }

    // Card detection
    if (this.matchesPatterns(name, 'card') || 
        (element.properties.styling.boxShadow && childCount >= 2)) {
      return 'card';
    }

    // Header detection
    if (this.matchesPatterns(name, 'header') || 
        (name.includes('nav') && childCount >= 2)) {
      return 'header';
    }

    // Navigation detection
    if (this.matchesPatterns(name, 'navigation') || 
        (name.includes('menu') && childCount >= 3)) {
      return 'navigation';
    }

    // Modal detection
    if (this.matchesPatterns(name, 'modal') || 
        (name.includes('popup') || name.includes('dialog'))) {
      return 'modal';
    }

    // Form detection
    if (this.matchesPatterns(name, 'form') || 
        (childCount >= 2 && this.hasMultipleInputs(element))) {
      return 'form';
    }

    // List detection
    if (this.matchesPatterns(name, 'list') || 
        (childCount >= 3 && this.hasSimilarChildren(element))) {
      return 'list';
    }

    return 'generic';
  }

  /**
   * Calculate reusability score based on various factors
   */
  private calculateReusabilityScore(element: ParsedDesignElement): number {
    let score = 0;

    // Base score for being marked as reusable
    if (element.isReusable) {
      score += 0.5;
    }

    // Score based on complexity
    const childCount = element.children.length;
    if (childCount >= 2) score += 0.2;
    if (childCount >= 5) score += 0.2;

    // Score based on styling complexity
    const styling = element.properties.styling;
    if (styling.backgroundColor) score += 0.1;
    if (styling.border) score += 0.1;
    if (styling.boxShadow) score += 0.1;
    if (styling.borderRadius) score += 0.05;

    // Score based on layout complexity
    const layout = element.properties.layout;
    if (layout.position === 'flex') score += 0.15;
    if (layout.padding) score += 0.05;
    if (layout.gap) score += 0.05;

    // Score based on content
    if (this.hasTextContent(element)) score += 0.1;
    if (this.hasImageContent(element)) score += 0.1;

    // Penalty for overly simple elements
    if (childCount === 0 && !element.properties.content?.text) {
      score -= 0.3;
    }

    return Math.max(0, Math.min(1, score));
  }

  /**
   * Generate appropriate component name
   */
  private generateComponentName(element: ParsedDesignElement, type: RecognizedComponent['type']): string {
    let baseName = element.componentName || toComponentName(element.name);
    
    // Ensure name reflects component type
    if (!baseName.toLowerCase().includes(type) && type !== 'generic') {
      baseName = `${toComponentName(type)}${baseName}`;
    }

    // Ensure uniqueness
    let counter = 1;
    let finalName = baseName;
    while (Array.from(this.recognizedComponents.values()).some(comp => comp.name === finalName)) {
      finalName = `${baseName}${counter}`;
      counter++;
    }

    return finalName;
  }

  /**
   * Extract component props from element structure
   */
  private extractComponentProps(element: ParsedDesignElement): ComponentProp[] {
    const props: ComponentProp[] = [];

    // Standard props
    props.push({
      name: 'className',
      type: 'string',
      optional: true,
      defaultValue: undefined,
    });

    // Content-based props
    if (this.hasTextContent(element)) {
      props.push({
        name: 'children',
        type: 'React.ReactNode',
        optional: true,
        defaultValue: undefined,
      });
    }

    if (element.properties.content?.text) {
      props.push({
        name: 'text',
        type: 'string',
        optional: true,
        defaultValue: `"${element.properties.content.text}"`,
      });
    }

    if (element.properties.content?.imageUrl) {
      props.push({
        name: 'src',
        type: 'string',
        optional: false,
        defaultValue: undefined,
      });
      props.push({
        name: 'alt',
        type: 'string',
        optional: true,
        defaultValue: `"${element.properties.content.altText || 'Image'}"`,
      });
    }

    if (element.properties.content?.placeholder) {
      props.push({
        name: 'placeholder',
        type: 'string',
        optional: true,
        defaultValue: `"${element.properties.content.placeholder}"`,
      });
    }

    // Interaction props based on component type
    const componentType = this.identifyComponentType(element);
    if (componentType === 'button') {
      props.push({
        name: 'onClick',
        type: '() => void',
        optional: true,
        defaultValue: undefined,
      });
      props.push({
        name: 'disabled',
        type: 'boolean',
        optional: true,
        defaultValue: 'false',
      });
    }

    if (componentType === 'input') {
      props.push({
        name: 'value',
        type: 'string',
        optional: true,
        defaultValue: undefined,
      });
      props.push({
        name: 'onChange',
        type: '(value: string) => void',
        optional: true,
        defaultValue: undefined,
      });
    }

    // Size/variant props for flexible components
    if (element.children.length > 0 || this.calculateReusabilityScore(element) > 0.7) {
      props.push({
        name: 'size',
        type: "'small' | 'medium' | 'large'",
        optional: true,
        defaultValue: "'medium'",
      });
      props.push({
        name: 'variant',
        type: "'primary' | 'secondary' | 'outline'",
        optional: true,
        defaultValue: "'primary'",
      });
    }

    return props;
  }

  /**
   * Assess component complexity
   */
  private assessComplexity(element: ParsedDesignElement): RecognizedComponent['complexity'] {
    const childCount = element.children.length;
    const hasComplexStyling = !!(
      element.properties.styling.boxShadow ||
      element.properties.styling.border ||
      (element.properties.layout.position === 'flex' && element.properties.layout.gap)
    );
    const hasInteractions = !!(
      element.properties.interactions?.onClick ||
      element.properties.interactions?.onHover
    );

    if (childCount >= 5 || (hasComplexStyling && hasInteractions)) {
      return 'complex';
    } else if (childCount >= 2 || hasComplexStyling || hasInteractions) {
      return 'medium';
    } else {
      return 'simple';
    }
  }

  /**
   * Group similar components and identify variants
   */
  private groupSimilarComponents(components: RecognizedComponent[]): RecognizedComponent[] {
    const grouped: RecognizedComponent[] = [];
    const processed = new Set<string>();

    for (const component of components) {
      if (processed.has(component.element.id)) {
        continue;
      }

      const similar = components.filter(other => 
        other !== component && 
        !processed.has(other.element.id) &&
        this.areSimilarComponents(component, other)
      );

      if (similar.length > 0) {
        // Create main component with variants
        const mainComponent = { ...component };
        mainComponent.variants = similar;
        
        // Mark all as processed
        processed.add(component.element.id);
        similar.forEach(s => processed.add(s.element.id));
        
        grouped.push(mainComponent);
      } else {
        grouped.push(component);
        processed.add(component.element.id);
      }
    }

    return grouped;
  }

  /**
   * Helper methods
   */
  private initializePatterns(): void {
    this.componentPatterns.set('button', [
      /btn/i, /button/i, /cta/i, /action/i, /submit/i
    ]);
    this.componentPatterns.set('input', [
      /input/i, /field/i, /textbox/i, /search/i, /form/i
    ]);
    this.componentPatterns.set('card', [
      /card/i, /tile/i, /panel/i, /item/i
    ]);
    this.componentPatterns.set('header', [
      /header/i, /top/i, /banner/i
    ]);
    this.componentPatterns.set('navigation', [
      /nav/i, /menu/i, /sidebar/i, /tabs/i
    ]);
    this.componentPatterns.set('modal', [
      /modal/i, /popup/i, /dialog/i, /overlay/i
    ]);
    this.componentPatterns.set('form', [
      /form/i, /signup/i, /login/i, /register/i
    ]);
    this.componentPatterns.set('list', [
      /list/i, /grid/i, /collection/i, /items/i
    ]);
  }

  private matchesPatterns(name: string, type: string): boolean {
    const patterns = this.componentPatterns.get(type);
    return patterns ? patterns.some(pattern => pattern.test(name)) : false;
  }

  private hasTextContent(element: ParsedDesignElement): boolean {
    return !!(element.properties.content?.text || 
             element.children.some(child => child.type === 'text'));
  }

  private hasImageContent(element: ParsedDesignElement): boolean {
    return !!(element.properties.content?.imageUrl || 
             element.children.some(child => child.type === 'image'));
  }

  private hasMultipleInputs(element: ParsedDesignElement): boolean {
    const inputCount = this.countElementsOfType(element, 'input');
    return inputCount >= 2;
  }

  private hasSimilarChildren(element: ParsedDesignElement): boolean {
    if (element.children.length < 3) return false;
    
    const firstChild = element.children[0];
    return element.children.slice(1).every(child => 
      child.type === firstChild.type &&
      child.children.length === firstChild.children.length
    );
  }

  private countElementsOfType(element: ParsedDesignElement, type: string): number {
    let count = element.type === type ? 1 : 0;
    return count + element.children.reduce((sum, child) => 
      sum + this.countElementsOfType(child, type), 0
    );
  }

  private areSimilarComponents(comp1: RecognizedComponent, comp2: RecognizedComponent): boolean {
    // Same type and similar structure
    return comp1.type === comp2.type &&
           Math.abs(comp1.element.children.length - comp2.element.children.length) <= 1 &&
           comp1.complexity === comp2.complexity;
  }
}
