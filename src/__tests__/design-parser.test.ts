import { DesignParser } from '../core/design-parser';
import { FigmaFile } from '../types/index';

describe('DesignParser', () => {
  const mockFigmaFile: FigmaFile = {
    document: {
      id: 'doc1',
      name: 'Document',
      type: 'DOCUMENT',
      children: [
        {
          id: 'canvas1',
          name: 'Page 1',
          type: 'CANVAS',
          children: [
            {
              id: 'frame1',
              name: 'Main Frame',
              type: 'FRAME',
              absoluteBoundingBox: { x: 0, y: 0, width: 375, height: 812 },
              children: [
                {
                  id: 'text1',
                  name: 'Title',
                  type: 'TEXT',
                  characters: 'Hello World',
                  absoluteBoundingBox: { x: 20, y: 20, width: 200, height: 40 },
                  style: {
                    fontFamily: 'Inter',
                    fontSize: 24,
                    fontWeight: 600,
                  },
                },
                {
                  id: 'rect1',
                  name: 'Button',
                  type: 'RECTANGLE',
                  absoluteBoundingBox: { x: 20, y: 80, width: 120, height: 44 },
                  fills: [
                    {
                      type: 'SOLID',
                      color: { r: 0.2, g: 0.6, b: 1, a: 1 },
                    },
                  ],
                  cornerRadius: 8,
                  children: [
                    {
                      id: 'text2',
                      name: 'Button Text',
                      type: 'TEXT',
                      characters: 'Click me',
                      absoluteBoundingBox: { x: 40, y: 92, width: 80, height: 20 },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    components: {},
    styles: {},
    name: 'Test Design',
    lastModified: '2024-01-01T00:00:00Z',
    thumbnailUrl: 'https://example.com/thumb.png',
    version: '1.0',
  };

  let parser: DesignParser;

  beforeEach(() => {
    parser = new DesignParser(mockFigmaFile);
  });

  describe('parse', () => {
    it('should parse Figma file and return design elements', () => {
      const elements = parser.parse();
      
      expect(elements).toHaveLength(1);
      expect(elements[0].name).toBe('Main Frame');
      expect(elements[0].type).toBe('container');
      expect(elements[0].children).toHaveLength(2);
    });

    it('should correctly identify text elements', () => {
      const elements = parser.parse();
      const textElement = elements[0].children[0];
      
      expect(textElement.type).toBe('text');
      expect(textElement.properties.content?.text).toBe('Hello World');
    });

    it('should correctly identify button elements', () => {
      const elements = parser.parse();
      const buttonElement = elements[0].children[1];
      
      expect(buttonElement.type).toBe('button');
      expect(buttonElement.properties.styling.backgroundColor).toBe('#3399ff');
      expect(buttonElement.properties.styling.borderRadius).toBe('0.500rem');
    });
  });

  describe('getStyleGuide', () => {
    it('should extract style guide from design', () => {
      const styleGuide = parser.getStyleGuide();
      
      expect(styleGuide).toHaveProperty('colors');
      expect(styleGuide).toHaveProperty('typography');
      expect(styleGuide).toHaveProperty('spacing');
      expect(styleGuide).toHaveProperty('breakpoints');
    });
  });

  describe('getComponentHierarchy', () => {
    it('should organize components by hierarchy', () => {
      const elements = parser.parse();
      const hierarchy = parser.getComponentHierarchy(elements);
      
      expect(hierarchy).toBeInstanceOf(Map);
    });
  });
});
