export { FigmaToReactConverter } from './core/converter.js';
export { FigmaAPIClient } from './services/figma-api.js';
export { OpenRouterClient } from './services/openrouter.js';
export { DesignParser } from './core/design-parser.js';
export { CodeGenerator } from './core/code-generator.js';
export { ComponentRecognizer } from './core/component-recognizer.js';

export * from './types/index.js';
export * from './config/index.js';
export * from './utils/logger.js';
export * from './utils/helpers.js';

// Main converter class for programmatic usage
export { FigmaToReactConverter as default } from './core/converter.js';
