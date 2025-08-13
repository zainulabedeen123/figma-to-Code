# Basic Usage Examples

## Getting Started

1. **Set up your environment variables:**

```bash
cp .env.example .env
```

Edit `.env` with your API keys:
```env
FIGMA_ACCESS_TOKEN=your_figma_token_here
OPENROUTER_API_KEY=your_openrouter_key_here
```

2. **Install dependencies:**

```bash
npm install
```

3. **Build the project:**

```bash
npm run build
```

## CLI Usage Examples

### Basic Conversion

Convert a Figma design to React components:

```bash
npx figma-to-react https://www.figma.com/file/abc123/My-Design
```

### Custom Output Directory

```bash
npx figma-to-react https://www.figma.com/file/abc123/My-Design --output ./my-components
```

### Different Styling Framework

```bash
# Use CSS Modules
npx figma-to-react https://www.figma.com/file/abc123/My-Design --style css

# Use Styled Components
npx figma-to-react https://www.figma.com/file/abc123/My-Design --style styled-components
```

### Interactive Mode

For a guided setup experience:

```bash
npx figma-to-react interactive
```

### Setup Mode

For first-time configuration:

```bash
npx figma-to-react setup
```

## Programmatic Usage

```typescript
import { FigmaToReactConverter } from 'figma-to-react-ai';

const converter = new FigmaToReactConverter({
  figmaToken: 'your-figma-token',
  openRouterKey: 'your-openrouter-key',
  outputDirectory: './generated-components',
  componentStyle: 'tailwind',
  typescript: true,
  debugMode: false,
  aiModel: 'qwen/qwen3-coder',
  maxTokens: 4000,
  temperature: 0.1,
});

async function convertDesign() {
  try {
    const result = await converter.convert('figma-file-id-or-url');
    
    console.log(`Generated ${result.components.length} components`);
    console.log(`Downloaded ${result.assets.length} assets`);
    console.log(`Used ${result.metadata.aiTokensUsed} AI tokens`);
    
    // Access individual components
    result.components.forEach(component => {
      console.log(`Component: ${component.name}`);
      console.log(`File: ${component.filePath}`);
      console.log(`Props: ${component.props.map(p => p.name).join(', ')}`);
    });
    
  } catch (error) {
    console.error('Conversion failed:', error);
  }
}

convertDesign();
```

## Expected Output Structure

After conversion, you'll get:

```
output/
├── components/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Header.tsx
│   └── index.ts
├── assets/
│   ├── logo.png
│   └── icon.png
├── package.json
├── tsconfig.json (if TypeScript enabled)
├── tailwind.config.js (if Tailwind enabled)
└── README.md
```

## Generated Component Example

```typescript
// components/Button.tsx
interface ButtonProps {
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
  variant?: 'primary' | 'secondary' | 'outline';
}

export default function Button({
  className = '',
  children,
  onClick,
  disabled = false,
  size = 'medium',
  variant = 'primary',
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors';
  
  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-base',
    large: 'px-6 py-3 text-lg',
  };
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50 disabled:border-blue-300',
  };
  
  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
```

## Tips for Best Results

1. **Organize your Figma file:** Use clear, descriptive names for layers and components
2. **Use Figma components:** Components in Figma will be recognized as reusable React components
3. **Consistent spacing:** Use consistent spacing values for better Tailwind class generation
4. **Semantic naming:** Use names like "Button", "Card", "Header" for better component recognition
5. **Group related elements:** Group elements that should be part of the same component

## Troubleshooting

### Common Issues

1. **Invalid Figma token:** Make sure your token has access to the file
2. **OpenRouter API errors:** Check your API key and account balance
3. **Large files:** Very complex designs may hit token limits - try breaking them into smaller sections
4. **Network timeouts:** Large assets may take time to download

### Debug Mode

Enable debug mode for detailed logging:

```bash
npx figma-to-react https://www.figma.com/file/abc123/My-Design --debug
```

Or programmatically:

```typescript
const converter = new FigmaToReactConverter({
  // ... other config
  debugMode: true,
});
```
