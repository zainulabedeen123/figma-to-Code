import {
  figmaColorToCSS,
  figmaColorToHex,
  pxToRem,
  toComponentName,
  toFileName,
  toCSSClassName,
  extractFigmaFileId,
  isValidBoundingBox,
  calculateRelativePosition,
  elementsOverlap,
} from '../utils/helpers';
import { Color, BoundingBox } from '../types/index';

describe('Helper Functions', () => {
  describe('figmaColorToCSS', () => {
    it('should convert Figma color to CSS RGB', () => {
      const color: Color = { r: 1, g: 0.5, b: 0, a: 1 };
      expect(figmaColorToCSS(color)).toBe('rgb(255, 128, 0)');
    });

    it('should convert Figma color to CSS RGBA when alpha < 1', () => {
      const color: Color = { r: 1, g: 0.5, b: 0, a: 0.8 };
      expect(figmaColorToCSS(color)).toBe('rgba(255, 128, 0, 0.8)');
    });
  });

  describe('figmaColorToHex', () => {
    it('should convert Figma color to hex', () => {
      const color: Color = { r: 1, g: 0.5, b: 0, a: 1 };
      expect(figmaColorToHex(color)).toBe('#ff8000');
    });

    it('should handle black color', () => {
      const color: Color = { r: 0, g: 0, b: 0, a: 1 };
      expect(figmaColorToHex(color)).toBe('#000000');
    });

    it('should handle white color', () => {
      const color: Color = { r: 1, g: 1, b: 1, a: 1 };
      expect(figmaColorToHex(color)).toBe('#ffffff');
    });
  });

  describe('pxToRem', () => {
    it('should convert pixels to rem with default base', () => {
      expect(pxToRem(16)).toBe('1.000rem');
      expect(pxToRem(32)).toBe('2.000rem');
      expect(pxToRem(8)).toBe('0.500rem');
    });

    it('should convert pixels to rem with custom base', () => {
      expect(pxToRem(20, 20)).toBe('1.000rem');
      expect(pxToRem(10, 20)).toBe('0.500rem');
    });
  });

  describe('toComponentName', () => {
    it('should convert string to valid React component name', () => {
      expect(toComponentName('my button')).toBe('MyButton');
      expect(toComponentName('user-profile-card')).toBe('UserProfileCard');
      expect(toComponentName('Header/Navigation')).toBe('HeaderNavigation');
    });

    it('should handle special characters', () => {
      expect(toComponentName('Button@#$%')).toBe('Button');
      expect(toComponentName('123 Button')).toBe('Button');
    });

    it('should ensure first letter is capitalized', () => {
      expect(toComponentName('button')).toBe('Button');
      expect(toComponentName('myComponent')).toBe('Mycomponent');
    });
  });

  describe('toFileName', () => {
    it('should convert string to valid file name', () => {
      expect(toFileName('My Button')).toBe('my-button');
      expect(toFileName('UserProfileCard')).toBe('userprofilecard');
      expect(toFileName('Header/Navigation')).toBe('headernavigation');
    });
  });

  describe('toCSSClassName', () => {
    it('should convert string to valid CSS class name', () => {
      expect(toCSSClassName('My Button')).toBe('my-button');
      expect(toCSSClassName('UserProfileCard')).toBe('userprofilecard');
      expect(toCSSClassName('Header/Navigation')).toBe('headernavigation');
    });

    it('should remove leading and trailing dashes', () => {
      expect(toCSSClassName('-my-class-')).toBe('my-class');
      expect(toCSSClassName('--test--')).toBe('test');
    });
  });

  describe('extractFigmaFileId', () => {
    it('should extract file ID from Figma URLs', () => {
      const urls = [
        'https://www.figma.com/file/abc123def456/My-Design',
        'https://www.figma.com/design/abc123def456/My-Design',
        'https://www.figma.com/proto/abc123def456/My-Design',
      ];

      urls.forEach(url => {
        expect(extractFigmaFileId(url)).toBe('abc123def456');
      });
    });

    it('should return null for invalid URLs', () => {
      expect(extractFigmaFileId('https://example.com')).toBeNull();
      expect(extractFigmaFileId('not-a-url')).toBeNull();
    });
  });

  describe('isValidBoundingBox', () => {
    it('should validate bounding boxes', () => {
      const validBox: BoundingBox = { x: 0, y: 0, width: 100, height: 50 };
      const invalidBox: BoundingBox = { x: 0, y: 0, width: 0, height: 50 };

      expect(isValidBoundingBox(validBox)).toBe(true);
      expect(isValidBoundingBox(invalidBox)).toBe(false);
      expect(isValidBoundingBox(undefined)).toBe(false);
    });
  });

  describe('calculateRelativePosition', () => {
    it('should calculate relative position correctly', () => {
      const childBox: BoundingBox = { x: 150, y: 100, width: 50, height: 30 };
      const parentBox: BoundingBox = { x: 100, y: 50, width: 200, height: 150 };

      const result = calculateRelativePosition(childBox, parentBox);
      expect(result).toEqual({ x: 50, y: 50 });
    });
  });

  describe('elementsOverlap', () => {
    it('should detect overlapping elements', () => {
      const box1: BoundingBox = { x: 0, y: 0, width: 100, height: 100 };
      const box2: BoundingBox = { x: 50, y: 50, width: 100, height: 100 };
      const box3: BoundingBox = { x: 200, y: 200, width: 100, height: 100 };

      expect(elementsOverlap(box1, box2)).toBe(true);
      expect(elementsOverlap(box1, box3)).toBe(false);
    });

    it('should handle edge cases', () => {
      const box1: BoundingBox = { x: 0, y: 0, width: 100, height: 100 };
      const box2: BoundingBox = { x: 100, y: 0, width: 100, height: 100 };

      expect(elementsOverlap(box1, box2)).toBe(false); // Adjacent, not overlapping
    });
  });
});
