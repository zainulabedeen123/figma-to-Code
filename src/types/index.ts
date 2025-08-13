// Core types for the Figma to React converter

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  visible?: boolean;
  children?: FigmaNode[];
  absoluteBoundingBox?: BoundingBox;
  constraints?: Constraints;
  fills?: Paint[];
  strokes?: Paint[];
  strokeWeight?: number;
  strokeAlign?: string;
  effects?: Effect[];
  cornerRadius?: number;
  characters?: string;
  style?: TypeStyle;
  layoutMode?: string;
  primaryAxisSizingMode?: string;
  counterAxisSizingMode?: string;
  primaryAxisAlignItems?: string;
  counterAxisAlignItems?: string;
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  itemSpacing?: number;
  layoutWrap?: string;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Constraints {
  vertical: string;
  horizontal: string;
}

export interface Paint {
  type: string;
  color?: Color;
  gradientStops?: GradientStop[];
  gradientHandlePositions?: Vector[];
  scaleMode?: string;
  imageRef?: string;
  opacity?: number;
}

export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface GradientStop {
  color: Color;
  position: number;
}

export interface Vector {
  x: number;
  y: number;
}

export interface Effect {
  type: string;
  visible: boolean;
  radius?: number;
  color?: Color;
  offset?: Vector;
  spread?: number;
}

export interface TypeStyle {
  fontFamily: string;
  fontPostScriptName?: string;
  fontWeight: number;
  fontSize: number;
  lineHeightPx?: number;
  lineHeightPercent?: number;
  letterSpacing?: number;
  textAlignHorizontal?: string;
  textAlignVertical?: string;
}

export interface FigmaFile {
  document: FigmaNode;
  components: Record<string, Component>;
  styles: Record<string, Style>;
  name: string;
  lastModified: string;
  thumbnailUrl: string;
  version: string;
}

export interface Component {
  key: string;
  name: string;
  description: string;
  componentSetId?: string;
  documentationLinks: DocumentationLink[];
}

export interface Style {
  key: string;
  name: string;
  description: string;
  styleType: string;
}

export interface DocumentationLink {
  uri: string;
}

export interface ReactComponent {
  name: string;
  code: string;
  imports: string[];
  props: ComponentProp[];
  children?: ReactComponent[];
  filePath: string;
}

export interface ComponentProp {
  name: string;
  type: string;
  optional: boolean;
  defaultValue: string | undefined;
}

export interface ConversionConfig {
  figmaToken: string;
  openRouterKey: string;
  outputDirectory: string;
  componentStyle: 'tailwind' | 'css' | 'styled-components';
  typescript: boolean;
  debugMode: boolean;
  aiModel: string;
  maxTokens: number;
  temperature: number;
}

export interface ConversionResult {
  components: ReactComponent[];
  styles: string;
  assets: Asset[];
  metadata: ConversionMetadata;
}

export interface Asset {
  name: string;
  url: string;
  type: 'image' | 'icon' | 'font';
  localPath: string;
}

export interface ConversionMetadata {
  figmaFileId: string;
  figmaFileName: string;
  conversionDate: string;
  totalComponents: number;
  totalAssets: number;
  aiTokensUsed: number;
}

export interface AIPromptContext {
  designData: FigmaNode;
  componentType: string;
  parentContext?: string;
  styleGuide?: StyleGuide;
  existingComponents?: string[];
}

export interface StyleGuide {
  colors: Record<string, string>;
  typography: Record<string, TypeStyle>;
  spacing: Record<string, number>;
  breakpoints: Record<string, number>;
}

export interface ParsedDesignElement {
  id: string;
  type: 'container' | 'text' | 'image' | 'button' | 'input' | 'icon' | 'component';
  name: string;
  properties: ElementProperties;
  children: ParsedDesignElement[];
  isReusable: boolean;
  componentName: string | undefined;
}

export interface ElementProperties {
  layout: LayoutProperties;
  styling: StylingProperties;
  content: ContentProperties | undefined;
  interactions: InteractionProperties | undefined;
}

export interface LayoutProperties {
  position: 'absolute' | 'relative' | 'flex' | 'grid';
  width: string;
  height: string;
  x?: number;
  y?: number;
  flexDirection?: 'row' | 'column';
  justifyContent?: string;
  alignItems?: string;
  gap?: string;
  padding?: string;
  margin?: string;
}

export interface StylingProperties {
  backgroundColor?: string;
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  borderRadius?: string;
  border?: string;
  boxShadow?: string;
  opacity?: number;
}

export interface ContentProperties {
  text?: string;
  imageUrl?: string;
  altText?: string;
  placeholder?: string;
}

export interface InteractionProperties {
  onClick?: string;
  onHover?: string;
  href?: string;
  target?: string;
}
