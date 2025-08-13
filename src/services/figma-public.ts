import axios, { AxiosInstance } from 'axios';
import { FigmaFile, FigmaNode } from '../types/index.js';
import { FIGMA_API_BASE_URL, FIGMA_OAUTH_CONFIG } from '../config/index.js';
import { logger } from '../utils/logger.js';

export interface FigmaUrlInfo {
  fileId: string;
  nodeId: string | undefined;
  isPublic: boolean;
  originalUrl: string;
}

export class FigmaPublicClient {
  private client: AxiosInstance;
  private clientId: string;

  constructor(clientId: string, _clientSecret: string) {
    this.clientId = clientId;
    // clientSecret parameter kept for future OAuth implementation
    
    this.client = axios.create({
      baseURL: FIGMA_API_BASE_URL,
      timeout: 30000,
    });

    // Add request/response interceptors
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`Making Figma API request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('Figma API request error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        logger.debug(`Figma API response: ${response.status} ${response.statusText}`);
        return response;
      },
      (error) => {
        logger.error('Figma API response error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Parse Figma URL to extract file ID and node ID
   */
  parseFigmaUrl(url: string): FigmaUrlInfo {
    logger.debug(`Parsing Figma URL: ${url}`);

    // Handle different Figma URL formats
    const patterns = [
      // Frame/node specific URLs (check these first!)
      /figma\.com\/file\/([a-zA-Z0-9]+).*node-id=([^&]+)/,
      /figma\.com\/design\/([a-zA-Z0-9]+).*node-id=([^&]+)/,
      // Standard file URLs (fallback)
      /figma\.com\/file\/([a-zA-Z0-9]+)/,
      // Design URLs (fallback)
      /figma\.com\/design\/([a-zA-Z0-9]+)/,
      // Prototype URLs (fallback)
      /figma\.com\/proto\/([a-zA-Z0-9]+)/,
    ];

    let fileId = '';
    let nodeId: string | undefined;

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        fileId = match[1];
        if (match[2]) {
          // Decode node ID (Figma uses URL encoding)
          nodeId = decodeURIComponent(match[2]).replace(/:/g, '-');
        }
        break;
      }
    }

    if (!fileId) {
      throw new Error('Invalid Figma URL. Please provide a valid Figma file or frame URL.');
    }

    return {
      fileId,
      nodeId,
      isPublic: true, // Assume public for now
      originalUrl: url,
    };
  }

  /**
   * Get file data from public Figma URL
   */
  async getPublicFile(url: string): Promise<FigmaFile> {
    const urlInfo = this.parseFigmaUrl(url);
    
    try {
      logger.info(`Fetching public Figma file: ${urlInfo.fileId}`);
      
      // Try to access the file without authentication first (for public files)
      const response = await this.client.get(`/files/${urlInfo.fileId}`);
      
      if (!response.data) {
        throw new Error('No data received from Figma API');
      }

      logger.success(`Successfully fetched public Figma file: ${response.data.name}`);
      return response.data;
      
    } catch (error: any) {
      if (error.response?.status === 403 || error.response?.status === 401) {
        // File is not public, need OAuth
        logger.info('File requires authentication, initiating OAuth flow...');
        throw new Error(`This Figma file is private. Please make sure the file is publicly accessible or share it with a public link.
        
To make a file public:
1. Open the file in Figma
2. Click "Share" button
3. Change permissions to "Anyone with the link can view"
4. Copy the link and try again`);
      } else if (error.response?.status === 404) {
        throw new Error('Figma file not found. Please check the URL and make sure the file exists.');
      } else {
        throw new Error(`Failed to fetch Figma file: ${error.message}`);
      }
    }
  }

  /**
   * Get specific node from public file
   */
  async getPublicNode(url: string): Promise<FigmaNode> {
    const urlInfo = this.parseFigmaUrl(url);

    if (!urlInfo.nodeId) {
      // If no specific node, get the first frame from the file
      const file = await this.getPublicFile(url);
      const firstCanvas = file.document.children?.[0];
      const firstFrame = firstCanvas?.children?.[0];

      if (!firstFrame) {
        throw new Error('No frames found in the Figma file');
      }

      return firstFrame;
    }

    try {
      logger.info(`Fetching specific frame/node: ${urlInfo.nodeId} from file: ${urlInfo.fileId}`);

      // Try to fetch the specific node directly (this works for public frames)
      const response = await this.client.get(`/files/${urlInfo.fileId}/nodes`, {
        params: { ids: urlInfo.nodeId }
      });

      if (response.data.err) {
        throw new Error(`Figma API error: ${response.data.err}`);
      }

      const nodeData = response.data.nodes[urlInfo.nodeId];
      if (!nodeData) {
        throw new Error(`Frame/node not found: ${urlInfo.nodeId}`);
      }

      return nodeData.document;

    } catch (error: any) {
      logger.error('Figma API response error:', error.response?.data);

      if (error.response?.status === 403) {
        throw new Error('This Figma frame is private. Please make sure the file is publicly accessible or share it with a public link.\n\nTo make a file public:\n1. Open the file in Figma\n2. Click "Share" button\n3. Change permissions to "Anyone with the link can view"\n4. Copy the link and try again');
      }

      if (error.response?.status === 401) {
        throw new Error('Authentication required. Please make sure the Figma file is public.');
      }

      if (error.response?.status === 404) {
        throw new Error('Frame not found. Please check the Figma URL and make sure the frame exists.');
      }

      throw new Error(`Failed to fetch Figma frame: ${error.message}`);
    }
  }

  /**
   * Get images from public file
   */
  async getPublicImages(url: string, nodeIds: string[]): Promise<Record<string, string>> {
    const urlInfo = this.parseFigmaUrl(url);
    
    try {
      logger.debug(`Fetching images for nodes: ${nodeIds.join(', ')}`);
      
      const response = await this.client.get(`/images/${urlInfo.fileId}`, {
        params: {
          ids: nodeIds.join(','),
          format: 'png',
          scale: 2,
        }
      });

      if (response.data.err) {
        throw new Error(`Figma API error: ${response.data.err}`);
      }

      return response.data.images;
      
    } catch (error: any) {
      logger.warn(`Failed to fetch images: ${error.message}`);
      return {};
    }
  }

  /**
   * Generate OAuth URL for private files (future enhancement)
   */
  generateOAuthUrl(state?: string): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: FIGMA_OAUTH_CONFIG.redirectUri,
      scope: FIGMA_OAUTH_CONFIG.scope,
      response_type: 'code',
      ...(state && { state }),
    });

    return `https://www.figma.com/oauth?${params.toString()}`;
  }

  /**
   * Validate if URL is a valid Figma URL
   */
  isValidFigmaUrl(url: string): boolean {
    try {
      this.parseFigmaUrl(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get file info without downloading full file
   */
  async getFileInfo(url: string): Promise<{ name: string; lastModified: string; thumbnailUrl: string }> {
    const urlInfo = this.parseFigmaUrl(url);
    
    try {
      const response = await this.client.get(`/files/${urlInfo.fileId}`, {
        params: { depth: 1 } // Minimal data
      });

      return {
        name: response.data.name,
        lastModified: response.data.lastModified,
        thumbnailUrl: response.data.thumbnailUrl,
      };
    } catch (error: any) {
      throw new Error(`Failed to get file info: ${error.message}`);
    }
  }

  /**
   * Check if file is publicly accessible
   */
  async isFilePublic(url: string): Promise<boolean> {
    try {
      await this.getFileInfo(url);
      return true;
    } catch (error: any) {
      if (error.response?.status === 403 || error.response?.status === 401) {
        return false;
      }
      throw error;
    }
  }
}
