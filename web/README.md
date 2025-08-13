# 🎨 Figma to React AI Converter - Web Frontend

A beautiful, modern web interface for converting Figma designs to React components using AI.

## ✨ Features

- **🎯 Simple URL Input**: Just paste your Figma design URL
- **⚙️ Flexible Configuration**: Choose styling framework, TypeScript, output settings
- **🤖 AI-Powered**: Uses QWEN 3 Coder for intelligent code generation
- **📱 Responsive Design**: Works perfectly on desktop and mobile
- **🎨 Beautiful UI**: Modern dark theme with smooth animations
- **📋 Code Preview**: View and copy generated components instantly
- **📦 Download Package**: Get all files as a downloadable package

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- The main CLI tool set up in the parent directory

### Installation

```bash
# Navigate to the web directory
cd web

# Install dependencies
npm install

# Start the development server
npm run dev
```

The web app will be available at `http://localhost:3000`

### Backend Setup

The web frontend communicates with your CLI tool via API routes. Make sure:

1. Your CLI tool is built and working in the parent directory
2. OpenRouter API key is configured
3. Figma OAuth credentials are set up

## 🎯 How It Works

### 1. **URL Input**
- Users paste their Figma design URL
- Real-time validation ensures URL format is correct
- Helpful instructions guide users on getting the right URL

### 2. **Configuration**
- Choose styling framework (Tailwind CSS, CSS Modules, Styled Components)
- Select TypeScript or JavaScript
- Set output directory preferences

### 3. **AI Conversion**
- Real-time progress tracking with animated steps
- Shows current conversion stage (validation, fetching, analyzing, generating, styling)
- Displays estimated time and progress percentage

### 4. **Code Preview**
- Tabbed interface for multiple components
- Syntax-highlighted code display
- One-click copy to clipboard
- Component props documentation
- Asset gallery with download links

## 🎨 Design System

### Colors
- **Figma Purple**: `#8B5CF6` - Primary actions, active states
- **Figma Blue**: `#3B82F6` - Secondary actions, links
- **Figma Green**: `#10B981` - Success states, completed items
- **Dark Background**: `#0F0F0F` - Main background
- **Dark Cards**: `#1A1A1A` - Component backgrounds
- **Dark Borders**: `#2A2A2A` - Subtle separators

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: Bold, gradient text for emphasis
- **Body**: Regular weight, high contrast
- **Code**: Monospace with syntax highlighting

### Animations
- **Framer Motion**: Smooth page transitions
- **Loading States**: Animated spinners and progress bars
- **Hover Effects**: Subtle color and scale transitions
- **Gradient Backgrounds**: Dynamic color transitions

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file:

```env
# OpenRouter API (already configured)
OPENROUTER_API_KEY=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

# Figma OAuth (already configured)
FIGMA_CLIENT_ID=sQwIb31CKhAYRFhmIQ2aGx
FIGMA_CLIENT_SECRET=EFjse3hGPi5GdogvDtRxiJSMloa2Fn

# Optional: Custom backend URL
BACKEND_URL=http://localhost:3001
```

### API Routes

- `POST /api/convert` - Main conversion endpoint
- `GET /api/download/:id` - Download generated files
- `GET /api/assets/:id/:file` - Serve generated assets

## 📱 Responsive Design

The interface is fully responsive and works on:

- **Desktop**: Full-featured experience with side-by-side layouts
- **Tablet**: Optimized for touch interactions
- **Mobile**: Streamlined single-column layout

## 🎯 User Experience

### Onboarding Flow
1. **Landing**: Clear value proposition and call-to-action
2. **URL Input**: Guided input with validation and help
3. **Configuration**: Visual options with recommendations
4. **Progress**: Real-time feedback during conversion
5. **Results**: Organized code preview with actions

### Error Handling
- **Invalid URLs**: Clear error messages with correction hints
- **Private Files**: Instructions on making files public
- **API Errors**: User-friendly error states with retry options
- **Network Issues**: Offline detection and retry mechanisms

## 🔮 Future Enhancements

- **Live Preview**: Real-time component rendering
- **Batch Conversion**: Multiple frames at once
- **Version History**: Track and compare conversions
- **Team Collaboration**: Share and comment on conversions
- **Integration**: Direct GitHub/VS Code integration
- **Templates**: Pre-built component templates

## 🛠️ Development

### Project Structure

```
web/
├── app/
│   ├── components/          # React components
│   │   ├── FigmaUrlInput.tsx
│   │   ├── ConfigurationPanel.tsx
│   │   ├── ConversionProgress.tsx
│   │   └── CodePreview.tsx
│   ├── api/                 # API routes
│   │   └── convert/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Main page
│   └── types.ts             # TypeScript types
├── public/                  # Static assets
├── package.json
├── tailwind.config.js
└── next.config.js
```

### Key Technologies

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type safety and better DX
- **Tailwind CSS**: Utility-first styling
- **Framer Motion**: Smooth animations
- **Lucide React**: Beautiful icons
- **React Hot Toast**: Elegant notifications

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup

Make sure to set environment variables in your deployment platform:
- `OPENROUTER_API_KEY`
- `FIGMA_CLIENT_ID` 
- `FIGMA_CLIENT_SECRET`

---

**Ready to convert Figma designs to React code with a beautiful web interface! 🎉**
