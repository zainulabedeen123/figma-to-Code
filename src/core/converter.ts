import fs from 'fs/promises';
import path from 'path';
import {
  ConversionConfig,
  ConversionResult,
  ConversionMetadata,
  ReactComponent,
  Asset,
} from '../types/index.js';
import { FigmaAPIClient } from '../services/figma-api.js';
import { FigmaPublicClient } from '../services/figma-public.js';
import { OpenRouterClient } from '../services/openrouter.js';
import { DesignParser } from './design-parser.js';
import { ComponentRecognizer } from './component-recognizer.js';
import { CodeGenerator } from './code-generator.js';
import { logger } from '../utils/logger.js';
import { formatFileSize } from '../utils/helpers.js';
import { FIGMA_OAUTH_CONFIG } from '../config/index.js';

export class FigmaToReactConverter {
  private config: ConversionConfig;
  private figmaClient: FigmaAPIClient;
  private figmaPublicClient: FigmaPublicClient;
  private openRouterClient: OpenRouterClient;
  private designParser?: DesignParser;
  private componentRecognizer: ComponentRecognizer;
  private codeGenerator?: CodeGenerator;

  constructor(config: ConversionConfig) {
    this.config = config;
    this.figmaClient = new FigmaAPIClient(config.figmaToken);
    this.figmaPublicClient = new FigmaPublicClient(
      FIGMA_OAUTH_CONFIG.clientId,
      FIGMA_OAUTH_CONFIG.clientSecret
    );
    this.openRouterClient = new OpenRouterClient(
      config.openRouterKey,
      config.aiModel,
      config.maxTokens,
      config.temperature
    );
    this.componentRecognizer = new ComponentRecognizer();
  }

  /**
   * Convert Figma design to React components
   */
  async convert(figmaUrl: string): Promise<ConversionResult> {
    const startTime = Date.now();
    let totalTokensUsed = 0;

    try {
      // Validate Figma URL format
      if (!this.figmaPublicClient.isValidFigmaUrl(figmaUrl)) {
        throw new Error('Invalid Figma URL. Please provide a valid Figma file or frame URL.');
      }

      logger.info(`Starting conversion for Figma URL: ${figmaUrl}`);

      // Step 1: Validate API connections
      await this.validateConnections();

      // Step 2: Fetch Figma frame/node data from public URL
      logger.progress('Fetching Figma design data...');

      // Check if URL contains node-id (frame-specific URL)
      const urlInfo = this.figmaPublicClient.parseFigmaUrl(figmaUrl);
      logger.debug(`Parsed URL info: fileId=${urlInfo.fileId}, nodeId=${urlInfo.nodeId}`);

      let figmaFile;
      if (urlInfo.nodeId) {
        // Frame-specific URL - get just the frame
        logger.info(`Fetching specific frame: ${urlInfo.nodeId}`);
        const frameNode = await this.figmaPublicClient.getPublicNode(figmaUrl);

        // Create a minimal file structure with just this frame
        figmaFile = {
          name: 'Selected Frame',
          document: {
            id: 'document',
            name: 'Document',
            type: 'DOCUMENT',
            children: [{
              id: 'canvas',
              name: 'Canvas',
              type: 'CANVAS',
              children: [frameNode]
            }]
          }
        };
      } else {
        // File URL - get entire file
        logger.info('Fetching entire Figma file');
        figmaFile = await this.figmaPublicClient.getPublicFile(figmaUrl);
      }
      
      // Step 3: Parse design data
      logger.progress('Parsing design structure...');
      this.designParser = new DesignParser(figmaFile);
      const parsedElements = this.designParser.parse();
      const styleGuide = this.designParser.getStyleGuide();

      // Step 4: Recognize components
      logger.progress('Recognizing reusable components...');
      const recognizedComponents = this.componentRecognizer.recognizeComponents(parsedElements);

      // Step 5: Generate code
      logger.progress('Generating React components...');
      this.codeGenerator = new CodeGenerator(this.openRouterClient, this.config, styleGuide);
      const components = await this.codeGenerator.generateComponents(recognizedComponents);

      // Step 6: Extract and download assets
      logger.progress('Extracting design assets...');
      const assets = await this.extractAssets(figmaUrl, figmaFile.document);

      // Step 7: Create output directory and write files
      logger.progress('Writing generated files...');
      await this.writeOutputFiles(components, assets, figmaFile.name);

      // Step 8: Generate metadata
      // urlInfo already declared above
      const metadata: ConversionMetadata = {
        figmaFileId: urlInfo.fileId,
        figmaFileName: figmaFile.name,
        conversionDate: new Date().toISOString(),
        totalComponents: components.length,
        totalAssets: assets.length,
        aiTokensUsed: totalTokensUsed,
      };

      const result: ConversionResult = {
        components,
        styles: this.generateStylesOutput(styleGuide),
        assets,
        metadata,
      };

      const duration = (Date.now() - startTime) / 1000;
      logger.success(`Conversion completed in ${duration.toFixed(2)}s`);

      return result;

    } catch (error) {
      logger.error('Conversion failed:', error as Error);
      throw error;
    }
  }

  /**
   * Validate API connections
   */
  private async validateConnections(): Promise<void> {
    logger.progress('Validating API connections...');

    // For public Figma access, we don't need to validate tokens
    // We'll validate when we actually try to fetch the file

    // Validate OpenRouter API
    const openRouterValid = await this.openRouterClient.validateConnection();
    if (!openRouterValid) {
      throw new Error('Invalid OpenRouter API key or model unavailable. Please check your credentials.');
    }

    logger.success('API connections validated successfully');
  }

  /**
   * Extract and download assets from Figma
   */
  private async extractAssets(figmaUrl: string, rootNode: any): Promise<Asset[]> {
    try {
      const urlInfo = this.figmaPublicClient.parseFigmaUrl(figmaUrl);
      const assets = await this.figmaClient.getAllAssets(urlInfo.fileId, rootNode);
      
      if (assets.length === 0) {
        logger.info('No assets found in the design');
        return [];
      }

      // Create assets directory
      const assetsDir = path.join(this.config.outputDirectory, 'assets');
      await fs.mkdir(assetsDir, { recursive: true });

      // Download each asset
      for (const asset of assets) {
        try {
          logger.debug(`Downloading asset: ${asset.name}`);
          
          const imageBuffer = await this.figmaClient.downloadImage(asset.url);
          const fileName = `${asset.name.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
          const filePath = path.join(assetsDir, fileName);
          
          await fs.writeFile(filePath, imageBuffer);
          asset.localPath = path.relative(this.config.outputDirectory, filePath);
          
          logger.debug(`Asset saved: ${asset.localPath} (${formatFileSize(imageBuffer.length)})`);
        } catch (error) {
          logger.warn(`Failed to download asset ${asset.name}: ${(error as Error).message}`);
        }
      }

      logger.success(`Downloaded ${assets.length} assets`);
      return assets;

    } catch (error) {
      logger.error('Failed to extract assets:', error as Error);
      return [];
    }
  }

  /**
   * Write all output files
   */
  private async writeOutputFiles(
    components: ReactComponent[],
    assets: Asset[],
    projectName: string
  ): Promise<void> {
    // Create output directory
    await fs.mkdir(this.config.outputDirectory, { recursive: true });

    // Create components directory
    const componentsDir = path.join(this.config.outputDirectory, 'components');
    await fs.mkdir(componentsDir, { recursive: true });

    // Write component files
    for (const component of components) {
      const filePath = path.join(this.config.outputDirectory, component.filePath);
      const fileDir = path.dirname(filePath);
      
      await fs.mkdir(fileDir, { recursive: true });
      await fs.writeFile(filePath, component.code, 'utf-8');
      
      logger.debug(`Component written: ${component.filePath}`);
    }

    // Write index file
    if (this.codeGenerator) {
      const indexContent = this.codeGenerator.generateIndexFile(components);
      await fs.writeFile(
        path.join(componentsDir, 'index.ts'),
        indexContent,
        'utf-8'
      );
    }

    // Write package.json
    if (this.codeGenerator) {
      const packageJson = this.codeGenerator.generatePackageJson(
        projectName.toLowerCase().replace(/[^a-z0-9]/g, '-')
      );
      await fs.writeFile(
        path.join(this.config.outputDirectory, 'package.json'),
        packageJson,
        'utf-8'
      );
    }

    // Write TypeScript config if needed
    if (this.config.typescript && this.codeGenerator) {
      const tsConfig = this.codeGenerator.generateTSConfig();
      if (tsConfig) {
        await fs.writeFile(
          path.join(this.config.outputDirectory, 'tsconfig.json'),
          tsConfig,
          'utf-8'
        );
      }
    }

    // Write Tailwind config if needed
    if (this.config.componentStyle === 'tailwind' && this.codeGenerator) {
      const tailwindConfig = this.codeGenerator.generateTailwindConfig();
      if (tailwindConfig) {
        await fs.writeFile(
          path.join(this.config.outputDirectory, 'tailwind.config.js'),
          tailwindConfig,
          'utf-8'
        );
      }
    }

    // Write README
    await this.writeReadme(components, assets, projectName);

    logger.success(`All files written to: ${this.config.outputDirectory}`);
  }

  /**
   * Generate styles output
   */
  private generateStylesOutput(styleGuide: any): string {
    if (this.config.componentStyle === 'tailwind') {
      return 'Styles are included in Tailwind configuration';
    }

    // Generate CSS or styled-components output
    return JSON.stringify(styleGuide, null, 2);
  }

  /**
   * Write README file
   */
  private async writeReadme(
    components: ReactComponent[],
    assets: Asset[],
    projectName: string
  ): Promise<void> {
    const readme = `# ${projectName}

Generated React components from Figma design using AI.

## Components

${components.map(comp => `- **${comp.name}** (\`${comp.filePath}\`)`).join('\n')}

## Assets

${assets.length > 0 ? assets.map(asset => `- ${asset.name} (\`${asset.localPath}\`)`).join('\n') : 'No assets found'}

## Usage

\`\`\`jsx
import { ${components.map(c => c.name).join(', ')} } from './components';

function App() {
  return (
    <div>
      {/* Use your generated components here */}
    </div>
  );
}
\`\`\`

## Installation

\`\`\`bash
npm install
\`\`\`

## Development

This project uses:
- React ${this.config.typescript ? 'with TypeScript' : ''}
- ${this.config.componentStyle === 'tailwind' ? 'Tailwind CSS' : this.config.componentStyle}

Generated on: ${new Date().toLocaleDateString()}
`;

    await fs.writeFile(
      path.join(this.config.outputDirectory, 'README.md'),
      readme,
      'utf-8'
    );
  }

  /**
   * Get conversion statistics
   */
  async getStats(): Promise<any> {
    // Implementation for getting conversion statistics
    return {
      // Add statistics here
    };
  }
}
