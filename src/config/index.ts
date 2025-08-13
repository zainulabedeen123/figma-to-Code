import dotenv from 'dotenv';
import { ConversionConfig } from '../types/index.js';

// Load environment variables
dotenv.config();

export const defaultConfig: ConversionConfig = {
  figmaToken: process.env.FIGMA_CLIENT_ID || '', // Using OAuth for public access
  openRouterKey: process.env.OPENROUTER_API_KEY || '',
  outputDirectory: process.env.OUTPUT_DIRECTORY || './output',
  componentStyle: (process.env.COMPONENT_STYLE as 'tailwind' | 'css' | 'styled-components') || 'tailwind',
  typescript: process.env.TYPESCRIPT_OUTPUT === 'true',
  debugMode: process.env.DEBUG_MODE === 'true',
  aiModel: process.env.AI_MODEL || 'qwen/qwen3-coder',
  maxTokens: parseInt(process.env.AI_MAX_TOKENS || '4000'),
  temperature: parseFloat(process.env.AI_TEMPERATURE || '0.1'),
};

export const FIGMA_API_BASE_URL = 'https://api.figma.com/v1';
export const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';

// Figma OAuth Configuration
export const FIGMA_OAUTH_CONFIG = {
  clientId: process.env.FIGMA_CLIENT_ID || '',
  clientSecret: process.env.FIGMA_CLIENT_SECRET || '',
  redirectUri: 'http://localhost:3000/callback', // For local development
  scope: 'file_read',
};

export const SUPPORTED_FIGMA_NODE_TYPES = [
  'DOCUMENT',
  'CANVAS',
  'FRAME',
  'GROUP',
  'VECTOR',
  'BOOLEAN_OPERATION',
  'STAR',
  'LINE',
  'ELLIPSE',
  'REGULAR_POLYGON',
  'RECTANGLE',
  'TEXT',
  'SLICE',
  'COMPONENT',
  'COMPONENT_SET',
  'INSTANCE',
] as const;

export const REACT_COMPONENT_MAPPING = {
  FRAME: 'div',
  GROUP: 'div',
  RECTANGLE: 'div',
  TEXT: 'span',
  ELLIPSE: 'div',
  VECTOR: 'svg',
  INSTANCE: 'component',
  COMPONENT: 'component',
} as const;

export const TAILWIND_SPACING_MAP = {
  0: '0',
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  8: '2rem',
  10: '2.5rem',
  12: '3rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  32: '8rem',
  40: '10rem',
  48: '12rem',
  56: '14rem',
  64: '16rem',
} as const;

export const AI_PROMPTS = {
  COMPONENT_GENERATION: `
You are an expert React developer tasked with converting Figma design data into clean, functional React components.

Given the following design data, generate a React component that accurately replicates the visual design:

Design Data: {designData}
Component Type: {componentType}
Parent Context: {parentContext}
Style Guide: {styleGuide}

Requirements:
1. Use TypeScript for type safety
2. Use Tailwind CSS for styling
3. Create semantic, accessible HTML structure
4. Handle responsive design appropriately
5. Extract reusable components when beneficial
6. Use proper React patterns and best practices
7. Include proper prop types and interfaces
8. Add meaningful comments for complex logic

Generate ONLY the React component code without any explanations or markdown formatting.
`,

  STYLE_EXTRACTION: `
Analyze the following Figma design data and extract a comprehensive style guide:

Design Data: {designData}

Extract:
1. Color palette (primary, secondary, accent, neutral colors)
2. Typography scale (font families, sizes, weights, line heights)
3. Spacing system (margins, paddings, gaps)
4. Border radius values
5. Shadow/elevation system
6. Breakpoints for responsive design

Return the style guide as a JSON object that can be used for consistent styling across components.
`,

  COMPONENT_OPTIMIZATION: `
Review and optimize the following React component code:

Component Code: {componentCode}
Design Requirements: {designRequirements}

Optimize for:
1. Performance (minimize re-renders, efficient prop usage)
2. Accessibility (ARIA labels, semantic HTML, keyboard navigation)
3. Maintainability (clear prop interfaces, good naming)
4. Reusability (extract common patterns, flexible props)
5. Code quality (remove redundancy, improve readability)

Return the optimized component code.
`,
} as const;

export function validateConfig(config: Partial<ConversionConfig>): string[] {
  const errors: string[] = [];

  if (!config.figmaToken) {
    errors.push('Figma access token is required. Set FIGMA_ACCESS_TOKEN environment variable.');
  }

  if (!config.openRouterKey) {
    errors.push('OpenRouter API key is required. Set OPENROUTER_API_KEY environment variable.');
  }

  if (config.componentStyle && !['tailwind', 'css', 'styled-components'].includes(config.componentStyle)) {
    errors.push('Component style must be one of: tailwind, css, styled-components');
  }

  if (config.maxTokens && (config.maxTokens < 100 || config.maxTokens > 8000)) {
    errors.push('Max tokens must be between 100 and 8000');
  }

  if (config.temperature && (config.temperature < 0 || config.temperature > 2)) {
    errors.push('Temperature must be between 0 and 2');
  }

  return errors;
}

export function mergeConfig(userConfig: Partial<ConversionConfig>): ConversionConfig {
  return {
    ...defaultConfig,
    ...userConfig,
  };
}
