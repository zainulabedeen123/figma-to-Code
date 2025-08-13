# 🎨 Public Figma to React Converter - Usage Guide

## 🎯 **How It Works**

This tool converts **any public Figma design** to React code using AI - **no personal tokens needed!**

Users simply:
1. Right-click on their Figma frame
2. Select "Copy/Paste as" → "Copy link to selection"
3. Paste that URL into our tool
4. Get beautiful React components generated!

## 🔑 **API Keys Setup**

### ✅ **Already Configured:**
- **OpenRouter API**: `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`
- **Figma OAuth App**: 
  - Client ID: `sQwIb31CKhAYRFhmIQ2aGx`
  - Client Secret: `EFjse3hGPi5GdogvDtRxiJSMloa2Fn`

### ❌ **No User Tokens Required!**
- Users don't need Figma access tokens
- Users don't need OpenRouter accounts
- Works with any public Figma design

## 🚀 **Usage Examples**

### **Basic Usage**
```bash
# Convert any public Figma design
npm run dev -- "https://www.figma.com/file/abc123/Design?node-id=1%3A2"

# Or with the built CLI
npx figma-to-react "https://www.figma.com/file/abc123/Design?node-id=1%3A2"
```

### **Interactive Mode**
```bash
npm run dev -- interactive
```

### **Setup (One-time)**
```bash
npm run dev -- setup
```

## 📋 **Supported Figma URL Formats**

The tool automatically handles these URL formats:

1. **File URLs**: `https://www.figma.com/file/abc123/My-Design`
2. **Design URLs**: `https://www.figma.com/design/abc123/My-Design`
3. **Frame-specific URLs**: `https://www.figma.com/file/abc123/Design?node-id=1%3A2`
4. **Prototype URLs**: `https://www.figma.com/proto/abc123/My-Design`

## 🎨 **How Users Get the Right URL**

### **Method 1: Copy Link to Selection (Recommended)**
1. Open the Figma design
2. Right-click on the frame/component to convert
3. Select **"Copy/Paste as"** → **"Copy link to selection"**
4. Use that URL with the tool

### **Method 2: Share Link**
1. Open the Figma file
2. Click **"Share"** button
3. Make sure permissions are set to **"Anyone with the link can view"**
4. Copy the share link

## ⚙️ **Configuration Options**

```bash
# Different styling frameworks
npm run dev -- <figma-url> --style tailwind    # Default
npm run dev -- <figma-url> --style css         # CSS Modules
npm run dev -- <figma-url> --style styled-components

# Custom output directory
npm run dev -- <figma-url> --output ./my-components

# JavaScript instead of TypeScript
npm run dev -- <figma-url> --no-typescript

# Enable debug mode
npm run dev -- <figma-url> --debug
```

## 📁 **Generated Output**

```
output/
├── components/
│   ├── Button.tsx          # Generated React components
│   ├── Card.tsx
│   ├── Header.tsx
│   └── index.ts            # Component exports
├── assets/
│   ├── logo.png            # Downloaded images
│   └── icons/
├── package.json            # Project configuration
├── tsconfig.json           # TypeScript config
├── tailwind.config.js      # Tailwind config
└── README.md               # Usage instructions
```

## 🔍 **Example Generated Component**

```typescript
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
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50',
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

## 🛠️ **For Developers**

### **Programmatic Usage**
```typescript
import { FigmaToReactConverter } from 'figma-to-react-ai';

const converter = new FigmaToReactConverter({
  figmaToken: 'sQwIb31CKhAYRFhmIQ2aGx', // OAuth Client ID
  openRouterKey: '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',
  outputDirectory: './generated-components',
  componentStyle: 'tailwind',
  typescript: true,
});

const result = await converter.convert('https://www.figma.com/file/abc123/Design?node-id=1%3A2');
console.log(`Generated ${result.components.length} components`);
```

## 🚨 **Requirements for Figma Files**

### **File Must Be Public**
- File permissions: "Anyone with the link can view"
- Or file must be in a public team/organization

### **If File Is Private**
The tool will show a helpful error message:
```
This Figma file is private. Please make sure the file is publicly accessible.

To make a file public:
1. Open the file in Figma
2. Click "Share" button  
3. Change permissions to "Anyone with the link can view"
4. Copy the link and try again
```

## 🎯 **Key Benefits**

1. **No User Setup Required**: Users don't need API tokens
2. **Works with Any Public Design**: No restrictions on file ownership
3. **AI-Powered Accuracy**: Uses QWEN 3 Coder for intelligent code generation
4. **Production Ready**: Generates clean, maintainable React components
5. **Multiple Frameworks**: Supports Tailwind, CSS Modules, Styled Components

## 🔮 **Future Enhancements**

- **OAuth Flow**: For private files (using your Figma app credentials)
- **Web Interface**: Browser-based tool for easier access
- **Batch Processing**: Convert multiple frames at once
- **Real-time Sync**: Watch for design changes and auto-update code

---

**Ready to Use!** 🚀

The tool is now configured to work with any public Figma design. Users just need to provide a Figma URL and get beautiful React code generated instantly!
