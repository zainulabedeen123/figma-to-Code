import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { OPENROUTER_BASE_URL } from '../config/index.js';
import { logger } from '../utils/logger.js';
import { AIPromptContext } from '../types/index.js';

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterRequest {
  model: string;
  messages: OpenRouterMessage[];
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  frequency_penalty?: number;
  presence_penalty?: number;
  stream?: boolean;
}

export interface OpenRouterResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class OpenRouterClient {
  private client: AxiosInstance;
  private model: string;
  private maxTokens: number;
  private temperature: number;

  constructor(
    apiKey: string,
    model: string = 'qwen/qwen3-coder',
    maxTokens: number = 4000,
    temperature: number = 0.1
  ) {
    this.model = model;
    this.maxTokens = maxTokens;
    this.temperature = temperature;

    this.client = axios.create({
      baseURL: OPENROUTER_BASE_URL,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://figma-to-react-ai.com',
        'X-Title': 'Figma to React AI Converter',
      },
      timeout: 120000, // 2 minutes timeout for AI generation
    });

    // Add request/response interceptors
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`Making OpenRouter API request to: ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('OpenRouter API request error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`OpenRouter API response: ${response.status}`);
        if (response.data.usage) {
          logger.debug(`Tokens used: ${response.data.usage.total_tokens}`);
        }
        return response;
      },
      (error) => {
        logger.error('OpenRouter API response error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Generate code using the AI model
   */
  async generateCode(prompt: string, systemPrompt?: string): Promise<{ code: string; tokensUsed: number }> {
    try {
      const messages: OpenRouterMessage[] = [];

      if (systemPrompt) {
        messages.push({
          role: 'system',
          content: systemPrompt,
        });
      }

      messages.push({
        role: 'user',
        content: prompt,
      });

      const request: OpenRouterRequest = {
        model: this.model,
        messages,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        top_p: 0.9,
        frequency_penalty: 0,
        presence_penalty: 0,
      };

      logger.debug('Sending request to OpenRouter API...');
      const response: AxiosResponse<OpenRouterResponse> = await this.client.post('/chat/completions', request);

      if (!response.data.choices || response.data.choices.length === 0) {
        throw new Error('No response generated from AI model');
      }

      const generatedCode = response.data.choices[0].message.content;
      const tokensUsed = response.data.usage?.total_tokens || 0;

      logger.success(`Code generated successfully (${tokensUsed} tokens used)`);
      return {
        code: generatedCode,
        tokensUsed,
      };
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Invalid OpenRouter API key. Please check your credentials.');
      } else if (error.response?.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else if (error.response?.status === 402) {
        throw new Error('Insufficient credits. Please check your OpenRouter account balance.');
      } else {
        throw new Error(`AI code generation failed: ${error.message}`);
      }
    }
  }

  /**
   * Generate React component code from design data
   */
  async generateReactComponent(context: AIPromptContext): Promise<{ code: string; tokensUsed: number }> {
    const systemPrompt = `You are an expert React developer specializing in converting Figma designs to clean, functional React components.

Your task is to generate a React component that accurately replicates the visual design provided in the design data.

Requirements:
1. Use TypeScript for type safety
2. Use Tailwind CSS for styling (prefer utility classes over custom CSS)
3. Create semantic, accessible HTML structure
4. Handle responsive design appropriately
5. Use proper React patterns and best practices
6. Include proper prop types and interfaces
7. Add meaningful comments for complex logic
8. Ensure the component is reusable and maintainable

Guidelines:
- Use descriptive component and prop names
- Implement proper accessibility attributes (ARIA labels, alt text, etc.)
- Handle edge cases and loading states
- Use modern React patterns (hooks, functional components)
- Optimize for performance (avoid unnecessary re-renders)
- Follow consistent code formatting and style

Generate ONLY the React component code without any explanations, markdown formatting, or additional text.`;

    const userPrompt = `Convert the following Figma design data to a React component:

Design Data:
${JSON.stringify(context.designData, null, 2)}

Component Type: ${context.componentType}
${context.parentContext ? `Parent Context: ${context.parentContext}` : ''}
${context.styleGuide ? `Style Guide: ${JSON.stringify(context.styleGuide, null, 2)}` : ''}
${context.existingComponents ? `Existing Components: ${context.existingComponents.join(', ')}` : ''}

Generate a complete, functional React component that accurately represents this design.`;

    return this.generateCode(userPrompt, systemPrompt);
  }

  /**
   * Generate style guide from design data
   */
  async generateStyleGuide(designData: any): Promise<{ styleGuide: string; tokensUsed: number }> {
    const systemPrompt = `You are a design system expert. Analyze the provided Figma design data and extract a comprehensive style guide.

Extract and organize:
1. Color palette (primary, secondary, accent, neutral colors with hex values)
2. Typography scale (font families, sizes, weights, line heights)
3. Spacing system (margins, paddings, gaps in rem/px)
4. Border radius values
5. Shadow/elevation system
6. Breakpoints for responsive design

Return the style guide as a well-structured JSON object that can be used for consistent styling across components.`;

    const userPrompt = `Analyze this Figma design data and extract a comprehensive style guide:

${JSON.stringify(designData, null, 2)}

Return only the JSON object without any explanations or markdown formatting.`;

    const result = await this.generateCode(userPrompt, systemPrompt);
    return {
      styleGuide: result.code,
      tokensUsed: result.tokensUsed,
    };
  }

  /**
   * Optimize generated component code
   */
  async optimizeComponent(
    componentCode: string,
    designRequirements: string
  ): Promise<{ optimizedCode: string; tokensUsed: number }> {
    const systemPrompt = `You are a React optimization expert. Review and optimize the provided React component code.

Optimize for:
1. Performance (minimize re-renders, efficient prop usage, memoization where appropriate)
2. Accessibility (ARIA labels, semantic HTML, keyboard navigation, screen reader support)
3. Maintainability (clear prop interfaces, good naming conventions, proper TypeScript types)
4. Reusability (extract common patterns, flexible props, composition over inheritance)
5. Code quality (remove redundancy, improve readability, follow React best practices)
6. Bundle size (tree-shaking friendly, avoid unnecessary dependencies)

Ensure the optimized code maintains the same visual appearance and functionality while improving the above aspects.

Return only the optimized React component code without explanations or markdown formatting.`;

    const userPrompt = `Optimize this React component code:

Component Code:
${componentCode}

Design Requirements:
${designRequirements}

Return the optimized component code that maintains the same functionality and appearance.`;

    const result = await this.generateCode(userPrompt, systemPrompt);
    return {
      optimizedCode: result.code,
      tokensUsed: result.tokensUsed,
    };
  }

  /**
   * Generate component props interface
   */
  async generatePropsInterface(
    componentCode: string,
    componentName: string
  ): Promise<{ propsInterface: string; tokensUsed: number }> {
    const systemPrompt = `You are a TypeScript expert. Analyze the provided React component code and generate a comprehensive props interface.

Create a TypeScript interface that:
1. Includes all props used in the component
2. Has proper type definitions for each prop
3. Marks optional props correctly
4. Includes JSDoc comments for complex props
5. Uses appropriate TypeScript utility types where beneficial
6. Follows TypeScript best practices

Return only the TypeScript interface definition without explanations or markdown formatting.`;

    const userPrompt = `Generate a TypeScript props interface for this React component:

Component Name: ${componentName}
Component Code:
${componentCode}

Return only the interface definition.`;

    const result = await this.generateCode(userPrompt, systemPrompt);
    return {
      propsInterface: result.code,
      tokensUsed: result.tokensUsed,
    };
  }

  /**
   * Validate API key and model availability
   */
  async validateConnection(): Promise<boolean> {
    try {
      const testRequest: OpenRouterRequest = {
        model: this.model,
        messages: [
          {
            role: 'user',
            content: 'Hello, this is a test message.',
          },
        ],
        max_tokens: 10,
        temperature: 0,
      };

      await this.client.post('/chat/completions', testRequest);
      return true;
    } catch (error) {
      logger.error('OpenRouter connection validation failed:', error as Error);
      return false;
    }
  }

  /**
   * Get available models
   */
  async getAvailableModels(): Promise<any[]> {
    try {
      const response = await this.client.get('/models');
      return response.data.data || [];
    } catch (error: any) {
      throw new Error(`Failed to fetch available models: ${error.message}`);
    }
  }

  /**
   * Get model information
   */
  async getModelInfo(modelId: string): Promise<any> {
    try {
      const models = await this.getAvailableModels();
      return models.find(model => model.id === modelId);
    } catch (error: any) {
      throw new Error(`Failed to get model info: ${error.message}`);
    }
  }
}
