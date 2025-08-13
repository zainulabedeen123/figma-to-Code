import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { FigmaFile, FigmaNode, Asset } from '../types/index.js';
import { FIGMA_API_BASE_URL } from '../config/index.js';
import { logger } from '../utils/logger.js';

export class FigmaAPIClient {
  private client: AxiosInstance;

  constructor(accessToken: string) {
    this.client = axios.create({
      baseURL: FIGMA_API_BASE_URL,
      headers: {
        'X-Figma-Token': accessToken,
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds timeout
    });

    // Add request/response interceptors for logging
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
   * Get file data from Figma API
   */
  async getFile(fileId: string): Promise<FigmaFile> {
    try {
      logger.info(`Fetching Figma file: ${fileId}`);
      
      const response: AxiosResponse<FigmaFile> = await this.client.get(`/files/${fileId}`);
      
      if (!response.data) {
        throw new Error('No data received from Figma API');
      }

      logger.success(`Successfully fetched Figma file: ${response.data.name}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 403) {
        throw new Error('Access denied. Please check your Figma access token and file permissions.');
      } else if (error.response?.status === 404) {
        throw new Error('Figma file not found. Please check the file ID.');
      } else {
        throw new Error(`Failed to fetch Figma file: ${error.message}`);
      }
    }
  }

  /**
   * Get specific nodes from a Figma file
   */
  async getNodes(fileId: string, nodeIds: string[]): Promise<Record<string, FigmaNode>> {
    try {
      logger.debug(`Fetching nodes: ${nodeIds.join(', ')}`);
      
      const response = await this.client.get(`/files/${fileId}/nodes`, {
        params: {
          ids: nodeIds.join(','),
        },
      });

      return response.data.nodes;
    } catch (error: any) {
      throw new Error(`Failed to fetch nodes: ${error.message}`);
    }
  }

  /**
   * Get images/assets from Figma file
   */
  async getImages(
    fileId: string, 
    nodeIds: string[], 
    options: {
      format?: 'jpg' | 'png' | 'svg' | 'pdf';
      scale?: number;
      svgIncludeId?: boolean;
      svgSimplifyStroke?: boolean;
    } = {}
  ): Promise<Record<string, string>> {
    try {
      logger.debug(`Fetching images for nodes: ${nodeIds.join(', ')}`);
      
      const params = {
        ids: nodeIds.join(','),
        format: options.format || 'png',
        scale: options.scale || 1,
        svg_include_id: options.svgIncludeId || false,
        svg_simplify_stroke: options.svgSimplifyStroke || true,
      };

      const response = await this.client.get(`/images/${fileId}`, { params });
      
      if (response.data.err) {
        throw new Error(`Figma API error: ${response.data.err}`);
      }

      return response.data.images;
    } catch (error: any) {
      throw new Error(`Failed to fetch images: ${error.message}`);
    }
  }

  /**
   * Download image from URL
   */
  async downloadImage(url: string): Promise<Buffer> {
    try {
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000,
      });
      
      return Buffer.from(response.data);
    } catch (error: any) {
      throw new Error(`Failed to download image: ${error.message}`);
    }
  }

  /**
   * Get file components
   */
  async getFileComponents(fileId: string): Promise<any> {
    try {
      logger.debug(`Fetching components for file: ${fileId}`);
      
      const response = await this.client.get(`/files/${fileId}/components`);
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to fetch components: ${error.message}`);
    }
  }

  /**
   * Get file styles
   */
  async getFileStyles(fileId: string): Promise<any> {
    try {
      logger.debug(`Fetching styles for file: ${fileId}`);
      
      const response = await this.client.get(`/files/${fileId}/styles`);
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to fetch styles: ${error.message}`);
    }
  }

  /**
   * Extract all image nodes from the design tree
   */
  extractImageNodes(node: FigmaNode): FigmaNode[] {
    const imageNodes: FigmaNode[] = [];
    
    // Check if current node is an image
    if (this.isImageNode(node)) {
      imageNodes.push(node);
    }
    
    // Recursively check children
    if (node.children) {
      for (const child of node.children) {
        imageNodes.push(...this.extractImageNodes(child));
      }
    }
    
    return imageNodes;
  }

  /**
   * Check if a node represents an image
   */
  private isImageNode(node: FigmaNode): boolean {
    // Check for image fills
    if (node.fills) {
      return node.fills.some(fill => fill.type === 'IMAGE');
    }
    
    // Check for vector nodes that might be icons
    if (node.type === 'VECTOR' || node.type === 'BOOLEAN_OPERATION') {
      return true;
    }
    
    return false;
  }

  /**
   * Extract all text nodes from the design tree
   */
  extractTextNodes(node: FigmaNode): FigmaNode[] {
    const textNodes: FigmaNode[] = [];
    
    if (node.type === 'TEXT') {
      textNodes.push(node);
    }
    
    if (node.children) {
      for (const child of node.children) {
        textNodes.push(...this.extractTextNodes(child));
      }
    }
    
    return textNodes;
  }

  /**
   * Extract component instances from the design tree
   */
  extractComponentInstances(node: FigmaNode): FigmaNode[] {
    const instances: FigmaNode[] = [];
    
    if (node.type === 'INSTANCE' || node.type === 'COMPONENT') {
      instances.push(node);
    }
    
    if (node.children) {
      for (const child of node.children) {
        instances.push(...this.extractComponentInstances(child));
      }
    }
    
    return instances;
  }

  /**
   * Get all assets (images, icons) from a Figma file
   */
  async getAllAssets(fileId: string, rootNode: FigmaNode): Promise<Asset[]> {
    const assets: Asset[] = [];
    
    try {
      // Extract all image nodes
      const imageNodes = this.extractImageNodes(rootNode);
      
      if (imageNodes.length === 0) {
        logger.info('No image assets found in the design');
        return assets;
      }

      logger.info(`Found ${imageNodes.length} image assets`);
      
      // Get image URLs from Figma API
      const nodeIds = imageNodes.map(node => node.id);
      const imageUrls = await this.getImages(fileId, nodeIds, {
        format: 'png',
        scale: 2, // 2x for retina displays
      });

      // Process each image
      for (const node of imageNodes) {
        const imageUrl = imageUrls[node.id];
        if (imageUrl) {
          const asset: Asset = {
            name: node.name || `asset-${node.id}`,
            url: imageUrl,
            type: node.type === 'VECTOR' ? 'icon' : 'image',
            localPath: '', // Will be set when downloaded
          };
          assets.push(asset);
        }
      }

      logger.success(`Extracted ${assets.length} assets`);
      return assets;
    } catch (error: any) {
      logger.error('Failed to extract assets:', error);
      return assets;
    }
  }

  /**
   * Validate access token
   */
  async validateToken(): Promise<boolean> {
    try {
      // Try to fetch user info to validate token
      await this.client.get('/me');
      return true;
    } catch (error) {
      return false;
    }
  }
}
