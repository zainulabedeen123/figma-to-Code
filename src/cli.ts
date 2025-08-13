#!/usr/bin/env node

import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import { FigmaToReactConverter } from './core/converter.js';
import { defaultConfig, mergeConfig } from './config/index.js';
import { logger, LogLevel } from './utils/logger.js';
import { FigmaPublicClient } from './services/figma-public.js';
import { FIGMA_OAUTH_CONFIG } from './config/index.js';
import { ConversionConfig } from './types/index.js';

const program = new Command();

program
  .name('figma-to-react')
  .description('Convert Figma designs to functional React code using AI')
  .version('1.0.0');

program
  .argument('<figma-url>', 'Figma frame URL (right-click frame → Copy/Paste as → Copy link to selection)')
  .option('-o, --output <directory>', 'Output directory for generated code', './output')
  .option('-s, --style <framework>', 'Styling framework (tailwind|css|styled-components)', 'tailwind')
  .option('-t, --typescript', 'Generate TypeScript code', true)
  .option('-d, --debug', 'Enable debug mode', false)
  .option('-v, --verbose', 'Enable verbose logging', false)
  .option('--figma-token <token>', 'Figma access token')
  .option('--openrouter-key <key>', 'OpenRouter API key')
  .option('--ai-model <model>', 'AI model to use', 'qwen/qwen3-coder')
  .option('--max-tokens <number>', 'Maximum tokens for AI generation', '4000')
  .option('--temperature <number>', 'AI temperature (0-2)', '0.1')
  .option('--auto-confirm', 'Skip confirmation prompts (for API usage)')
  .action(async (figmaUrl: string, options: any) => {
    try {
      // Set up logging
      if (options.verbose) {
        logger.setLevel(LogLevel.DEBUG);
      } else if (options.debug) {
        logger.setLevel(LogLevel.DEBUG);
      }

      logger.info('Starting Figma to React conversion...');

      // Validate Figma URL
      const figmaPublicClient = new FigmaPublicClient(
        FIGMA_OAUTH_CONFIG.clientId,
        FIGMA_OAUTH_CONFIG.clientSecret
      );

      if (!figmaPublicClient.isValidFigmaUrl(figmaUrl)) {
        logger.error('Invalid Figma URL provided');
        logger.info('Please provide a valid Figma frame URL. To get the correct URL:');
        logger.info('1. Open your design in Figma');
        logger.info('2. Right-click on the FRAME you want to convert');
        logger.info('3. Select "Copy/Paste as" → "Copy link to selection"');
        logger.info('4. Use that frame URL with this tool');
        process.exit(1);
      }

      // Build configuration
      const config: ConversionConfig = mergeConfig({
        figmaToken: options.figmaToken || FIGMA_OAUTH_CONFIG.clientId, // Use provided token or fallback to OAuth client ID
        openRouterKey: options.openrouterKey,
        outputDirectory: options.output,
        componentStyle: options.style,
        typescript: options.typescript,
        debugMode: options.debug,
        aiModel: options.aiModel,
        maxTokens: parseInt(options.maxTokens),
        temperature: parseFloat(options.temperature),
      });

      // Validate configuration (only need OpenRouter key now)
      if (!config.openRouterKey) {
        const answers = await inquirer.prompt([
          {
            type: 'password',
            name: 'openRouterKey',
            message: 'Enter your OpenRouter API key:',
            validate: (input: string) => input.length > 0 || 'OpenRouter key is required',
          },
        ]);
        config.openRouterKey = answers.openRouterKey;
      }

      // Create converter instance
      const converter = new FigmaToReactConverter(config);

      // Show conversion summary
      console.log(chalk.cyan('\n📋 Conversion Summary:'));
      console.log(`  Figma URL: ${chalk.yellow(figmaUrl)}`);
      console.log(`  Output Directory: ${chalk.yellow(config.outputDirectory)}`);
      console.log(`  Style Framework: ${chalk.yellow(config.componentStyle)}`);
      console.log(`  TypeScript: ${chalk.yellow(config.typescript ? 'Yes' : 'No')}`);
      console.log(`  AI Model: ${chalk.yellow(config.aiModel)}`);

      // Skip confirmation if --auto-confirm flag is present (for API calls)
      if (!options.autoConfirm) {
        const { proceed } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'proceed',
            message: 'Proceed with conversion?',
            default: true,
          },
        ]);

        if (!proceed) {
          logger.info('Conversion cancelled by user');
          process.exit(0);
        }
      } else {
        logger.info('Auto-confirming conversion (API mode)');
      }

      // Start conversion with progress indicators
      const spinner = ora('Fetching Figma design data...').start();

      try {
        const result = await converter.convert(figmaUrl);

        spinner.succeed('Conversion completed successfully!');

        // Show results
        console.log(chalk.green('\n✅ Conversion Results:'));
        console.log(`  Components Generated: ${chalk.yellow(result.components.length)}`);
        console.log(`  Assets Downloaded: ${chalk.yellow(result.assets.length)}`);
        console.log(`  AI Tokens Used: ${chalk.yellow(result.metadata.aiTokensUsed)}`);
        console.log(`  Output Location: ${chalk.yellow(config.outputDirectory)}`);

        // List generated components
        if (result.components.length > 0) {
          console.log(chalk.cyan('\n📦 Generated Components:'));
          result.components.forEach(component => {
            console.log(`  - ${chalk.yellow(component.name)} (${component.filePath})`);
          });
        }

        logger.success('Figma to React conversion completed successfully!');
        logger.info(`Check the output directory: ${config.outputDirectory}`);

      } catch (error) {
        spinner.fail('Conversion failed');
        throw error;
      }

    } catch (error) {
      logger.error('Conversion failed:', error as Error);
      process.exit(1);
    }
  });

// Interactive mode command
program
  .command('interactive')
  .alias('i')
  .description('Run in interactive mode with guided setup')
  .action(async () => {
    console.log(chalk.cyan('🎨 Welcome to Figma to React AI Converter!'));
    console.log(chalk.gray('This tool will guide you through converting your Figma design to React code.\n'));

    try {
      const figmaPublicClient = new FigmaPublicClient(
        FIGMA_OAUTH_CONFIG.clientId,
        FIGMA_OAUTH_CONFIG.clientSecret
      );

      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'figmaUrl',
          message: 'Enter your Figma frame URL (right-click frame → Copy/Paste as → Copy link to selection):',
          validate: (input: string) => {
            return figmaPublicClient.isValidFigmaUrl(input) ? true : 'Please enter a valid Figma URL';
          },
        },

        {
          type: 'password',
          name: 'openRouterKey',
          message: 'Enter your OpenRouter API key:',
          when: !defaultConfig.openRouterKey,
        },
        {
          type: 'input',
          name: 'outputDirectory',
          message: 'Output directory:',
          default: './output',
        },
        {
          type: 'list',
          name: 'componentStyle',
          message: 'Choose styling framework:',
          choices: [
            { name: 'Tailwind CSS (Recommended)', value: 'tailwind' },
            { name: 'CSS Modules', value: 'css' },
            { name: 'Styled Components', value: 'styled-components' },
          ],
          default: 'tailwind',
        },
        {
          type: 'confirm',
          name: 'typescript',
          message: 'Generate TypeScript code?',
          default: true,
        },
        {
          type: 'confirm',
          name: 'debugMode',
          message: 'Enable debug mode?',
          default: false,
        },
      ]);

      // Run conversion with public URL
      const config: ConversionConfig = mergeConfig({
        figmaToken: FIGMA_OAUTH_CONFIG.clientId,
        openRouterKey: answers.openRouterKey || defaultConfig.openRouterKey,
        outputDirectory: answers.outputDirectory,
        componentStyle: answers.componentStyle,
        typescript: answers.typescript,
        debugMode: answers.debugMode,
      });

      const converter = new FigmaToReactConverter(config);
      const spinner = ora('Converting Figma design to React code...').start();

      const result = await converter.convert(answers.figmaUrl);

      spinner.succeed('Conversion completed successfully!');
      
      console.log(chalk.green('\n✅ Conversion completed!'));
      console.log(`Generated ${result.components.length} components in ${config.outputDirectory}`);

    } catch (error) {
      logger.error('Interactive conversion failed:', error as Error);
      process.exit(1);
    }
  });

// Setup command for first-time users
program
  .command('setup')
  .description('Set up API credentials and configuration')
  .action(async () => {
    console.log(chalk.cyan('🔧 Setting up Figma to React AI Converter\n'));

    console.log(chalk.yellow('ℹ️  This tool works with public Figma designs - no personal tokens needed!'));
    console.log(chalk.gray('Just make sure your Figma file is publicly accessible.\n'));

    const answers = await inquirer.prompt([
      {
        type: 'password',
        name: 'openRouterKey',
        message: 'Enter your OpenRouter API key (get it from https://openrouter.ai/):',
        validate: (input: string) => input.length > 0 || 'OpenRouter key is required',
      },
    ]);

    // Create .env file
    const envContent = `# Figma OAuth App Configuration (for public access)
FIGMA_CLIENT_ID=sQwIb31CKhAYRFhmIQ2aGx
FIGMA_CLIENT_SECRET=EFjse3hGPi5GdogvDtRxiJSMloa2Fn

# OpenRouter API Configuration
OPENROUTER_API_KEY=${answers.openRouterKey}
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1

# AI Model Configuration
AI_MODEL=qwen/qwen3-coder
AI_MAX_TOKENS=4000
AI_TEMPERATURE=0.1

# Output Configuration
OUTPUT_DIRECTORY=./output
COMPONENT_STYLE=tailwind
TYPESCRIPT_OUTPUT=true

# Debug Configuration
DEBUG_MODE=false
VERBOSE_LOGGING=false`;

    const fs = await import('fs/promises');
    await fs.writeFile('.env', envContent);

    console.log(chalk.green('\n✅ Setup completed!'));
    console.log('Configuration saved to .env file');
    console.log('\nYou can now run:');
    console.log(chalk.cyan('  figma-to-react <figma-url>'));
    console.log(chalk.cyan('  figma-to-react interactive'));
  });

program.parse();
