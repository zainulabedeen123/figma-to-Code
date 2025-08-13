import {
  ReactComponent,
  ComponentProp,
  ConversionConfig,
  StyleGuide,
} from '../types/index.js';
import { RecognizedComponent } from './component-recognizer.js';
import { OpenRouterClient } from '../services/openrouter.js';
import { toFileName } from '../utils/helpers.js';
import { logger } from '../utils/logger.js';

export class CodeGenerator {
  private openRouterClient: OpenRouterClient;
  private config: ConversionConfig;
  private styleGuide: StyleGuide;
  private generatedComponents: Map<string, ReactComponent> = new Map();

  constructor(
    openRouterClient: OpenRouterClient,
    config: ConversionConfig,
    styleGuide: StyleGuide
  ) {
    this.openRouterClient = openRouterClient;
    this.config = config;
    this.styleGuide = styleGuide;
  }

  /**
   * Generate React components from recognized components
   */
  async generateComponents(recognizedComponents: RecognizedComponent[]): Promise<ReactComponent[]> {
    logger.info(`Generating code for ${recognizedComponents.length} components...`);

    const components: ReactComponent[] = [];

    for (const recognized of recognizedComponents) {
      try {
        logger.progress(`Generating ${recognized.name}...`);
        
        const component = await this.generateSingleComponent(recognized);
        components.push(component);
        this.generatedComponents.set(recognized.name, component);
        
        // Generate variants if any
        for (const variant of recognized.variants) {
          const variantComponent = await this.generateSingleComponent(variant);
          components.push(variantComponent);
          this.generatedComponents.set(variant.name, variantComponent);
        }
        
      } catch (error) {
        logger.error(`Failed to generate component ${recognized.name}:`, error as Error);
      }
    }

    logger.success(`Generated ${components.length} React components`);
    return components;
  }

  /**
   * Generate a single React component
   */
  private async generateSingleComponent(recognized: RecognizedComponent): Promise<ReactComponent> {
    const componentName = recognized.name;
    const element = recognized.element;
    
    // Prepare AI context
    const aiContext = {
      designData: element,
      componentType: recognized.type,
      styleGuide: this.styleGuide,
      existingComponents: Array.from(this.generatedComponents.keys()),
    };

    // Generate component code using AI
    const { code } = await this.openRouterClient.generateReactComponent(aiContext);
    
    // Post-process the generated code
    const processedCode = this.postProcessCode(code, componentName, recognized.props);
    
    // Extract imports from the generated code
    const imports = this.extractImports(processedCode);
    
    // Generate file path
    const filePath = this.generateFilePath(componentName);

    const component: ReactComponent = {
      name: componentName,
      code: processedCode,
      imports,
      props: recognized.props,
      children: [], // Will be populated if needed
      filePath,
    };

    return component;
  }

  /**
   * Post-process generated code to ensure consistency and quality
   */
  private postProcessCode(code: string, componentName: string, props: ComponentProp[]): string {
    let processedCode = code;

    // Ensure proper component name
    processedCode = this.ensureComponentName(processedCode, componentName);
    
    // Ensure TypeScript if configured
    if (this.config.typescript) {
      processedCode = this.ensureTypeScript(processedCode, componentName, props);
    }
    
    // Ensure proper styling framework
    processedCode = this.ensureStylingFramework(processedCode);
    
    // Clean up and format
    processedCode = this.cleanupCode(processedCode);
    
    return processedCode;
  }

  /**
   * Ensure the component has the correct name
   */
  private ensureComponentName(code: string, componentName: string): string {
    // Replace any incorrect component names with the correct one
    const componentRegex = /(?:export\s+(?:default\s+)?(?:const|function)\s+)(\w+)/g;
    return code.replace(componentRegex, (match, name) => {
      return match.replace(name, componentName);
    });
  }

  /**
   * Ensure TypeScript types are properly defined
   */
  private ensureTypeScript(code: string, componentName: string, props: ComponentProp[]): string {
    if (!this.config.typescript) return code;

    // Generate props interface
    const propsInterface = this.generatePropsInterface(componentName, props);
    
    // Check if interface already exists
    if (!code.includes(`interface ${componentName}Props`)) {
      // Add interface before component definition
      const componentDefRegex = /(export\s+(?:default\s+)?(?:const|function)\s+\w+)/;
      code = code.replace(componentDefRegex, `${propsInterface}\n\n$1`);
    }

    // Ensure component uses the props interface
    const componentRegex = /(?:const|function)\s+(\w+)\s*\(([^)]*)\)/;
    code = code.replace(componentRegex, (match, _name, params) => {
      if (!params.includes(`${componentName}Props`)) {
        return match.replace(params, `props: ${componentName}Props`);
      }
      return match;
    });

    return code;
  }

  /**
   * Generate TypeScript props interface
   */
  private generatePropsInterface(componentName: string, props: ComponentProp[]): string {
    const interfaceProps = props.map(prop => {
      const optional = prop.optional ? '?' : '';
      const comment = prop.defaultValue ? ` // Default: ${prop.defaultValue}` : '';
      return `  ${prop.name}${optional}: ${prop.type};${comment}`;
    }).join('\n');

    return `interface ${componentName}Props {
${interfaceProps}
}`;
  }

  /**
   * Ensure proper styling framework usage
   */
  private ensureStylingFramework(code: string): string {
    switch (this.config.componentStyle) {
      case 'tailwind':
        return this.ensureTailwindCSS(code);
      case 'css':
        return this.ensureCSSModules(code);
      case 'styled-components':
        return this.ensureStyledComponents(code);
      default:
        return code;
    }
  }

  /**
   * Ensure Tailwind CSS usage
   */
  private ensureTailwindCSS(code: string): string {
    // Replace any inline styles with Tailwind classes where possible
    // This is a simplified implementation
    return code;
  }

  /**
   * Ensure CSS Modules usage
   */
  private ensureCSSModules(code: string): string {
    // Convert to CSS modules pattern
    // This is a simplified implementation
    return code;
  }

  /**
   * Ensure Styled Components usage
   */
  private ensureStyledComponents(code: string): string {
    // Convert to styled-components pattern
    // This is a simplified implementation
    return code;
  }

  /**
   * Clean up and format the generated code
   */
  private cleanupCode(code: string): string {
    // Remove any AI-generated explanations or markdown
    code = code.replace(/```[\w]*\n?/g, '');
    code = code.replace(/^[^import|^interface|^export|^const|^function].*/gm, '');
    
    // Remove empty lines at the beginning and end
    code = code.trim();
    
    // Ensure proper line endings
    code = code.replace(/\r\n/g, '\n');
    
    // Remove excessive empty lines
    code = code.replace(/\n{3,}/g, '\n\n');
    
    return code;
  }

  /**
   * Extract imports from generated code
   */
  private extractImports(code: string): string[] {
    const imports: string[] = [];
    const importRegex = /import\s+.*?from\s+['"]([^'"]+)['"];?/g;
    
    let match;
    while ((match = importRegex.exec(code)) !== null) {
      imports.push(match[1]);
    }
    
    return imports;
  }

  /**
   * Generate file path for component
   */
  private generateFilePath(componentName: string): string {
    const fileName = toFileName(componentName);
    const extension = this.config.typescript ? '.tsx' : '.jsx';
    return `components/${fileName}${extension}`;
  }

  /**
   * Generate index file for all components
   */
  generateIndexFile(components: ReactComponent[]): string {
    const exports = components.map(component => {
      const fileName = component.filePath.replace(/\.(tsx|jsx)$/, '');
      return `export { default as ${component.name} } from './${fileName}';`;
    }).join('\n');

    return `// Auto-generated component exports
${exports}
`;
  }

  /**
   * Generate package.json for the output
   */
  generatePackageJson(projectName: string = 'figma-generated-components'): string {
    const dependencies: Record<string, string> = {
      'react': '^18.0.0',
      'react-dom': '^18.0.0',
    };

    if (this.config.componentStyle === 'tailwind') {
      dependencies['tailwindcss'] = '^3.0.0';
    } else if (this.config.componentStyle === 'styled-components') {
      dependencies['styled-components'] = '^6.0.0';
    }

    if (this.config.typescript) {
      dependencies['@types/react'] = '^18.0.0';
      dependencies['@types/react-dom'] = '^18.0.0';
      dependencies['typescript'] = '^5.0.0';
    }

    const packageJson = {
      name: projectName,
      version: '1.0.0',
      description: 'React components generated from Figma design',
      main: 'index.js',
      type: 'module',
      scripts: {
        build: this.config.typescript ? 'tsc' : 'echo "No build step required"',
        dev: 'echo "Add your development server here"',
      },
      dependencies,
      peerDependencies: {
        react: '>=16.8.0',
        'react-dom': '>=16.8.0',
      },
    };

    return JSON.stringify(packageJson, null, 2);
  }

  /**
   * Generate TypeScript configuration if needed
   */
  generateTSConfig(): string | null {
    if (!this.config.typescript) return null;

    const tsConfig = {
      compilerOptions: {
        target: 'ES2020',
        lib: ['DOM', 'DOM.Iterable', 'ES6'],
        allowJs: true,
        skipLibCheck: true,
        esModuleInterop: true,
        allowSyntheticDefaultImports: true,
        strict: true,
        forceConsistentCasingInFileNames: true,
        moduleResolution: 'node',
        resolveJsonModule: true,
        isolatedModules: true,
        noEmit: true,
        jsx: 'react-jsx',
      },
      include: ['src'],
      exclude: ['node_modules'],
    };

    return JSON.stringify(tsConfig, null, 2);
  }

  /**
   * Generate Tailwind config if needed
   */
  generateTailwindConfig(): string | null {
    if (this.config.componentStyle !== 'tailwind') return null;

    return `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: ${JSON.stringify(this.styleGuide.colors, null, 8)},
      fontFamily: {
        // Add custom fonts from style guide
      },
      spacing: ${JSON.stringify(this.styleGuide.spacing, null, 8)},
    },
  },
  plugins: [],
}`;
  }
}
