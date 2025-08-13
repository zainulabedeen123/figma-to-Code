# 🚀 Setup Guide - Figma to React AI Converter

## ✅ Current Status

### OpenRouter API Key ✅ CONFIGURED
- **Status**: ✅ Ready to use
- **Key**: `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`
- **Model**: `qwen/qwen3-coder`
- **Purpose**: AI-powered React code generation

### Figma Access Token ❌ NEEDED
- **Status**: ❌ Required for tool to work
- **Purpose**: Access Figma design files and extract design data

## 🔑 How to Get Your Figma Access Token

### Step 1: Go to Figma Settings
1. Open [Figma](https://www.figma.com) in your browser
2. Click on your profile picture (top right)
3. Select **"Settings"** from the dropdown

### Step 2: Create Personal Access Token
1. Scroll down to **"Personal access tokens"** section
2. Click **"Create new token"**
3. Give it a descriptive name: `"Figma to React AI Converter"`
4. Click **"Create token"**

### Step 3: Copy the Token
1. **IMPORTANT**: Copy the token immediately (it won't be shown again)
2. It will look something like: `figd_abcdefghijklmnopqrstuvwxyz123456789`

### Step 4: Add to Environment File
1. Open the `.env` file in this project
2. Replace `your_figma_access_token_here` with your actual token:

```env
FIGMA_ACCESS_TOKEN=figd_your_actual_token_here
```

## 🧪 Testing the Setup

Once you have both API keys configured, test the tool:

### Option 1: Interactive Setup
```bash
npm run dev -- setup
```

### Option 2: Test with a Sample Figma File
```bash
# Replace with your actual Figma file URL
npm run dev -- "https://www.figma.com/file/your-file-id/Your-Design-Name"
```

### Option 3: Interactive Mode
```bash
npm run dev -- interactive
```

## 📋 Complete Configuration Checklist

- [x] **OpenRouter API Key** - ✅ Configured
- [ ] **Figma Access Token** - ❌ Needed from you
- [x] **Project Built** - ✅ Ready
- [x] **Dependencies Installed** - ✅ Ready

## 🎯 What Happens Next

Once you provide your Figma access token:

1. **Extract Design Data**: Tool fetches your Figma design structure
2. **AI Analysis**: QWEN 3 Coder analyzes the design and generates React code
3. **Component Generation**: Creates TypeScript React components with Tailwind CSS
4. **Asset Download**: Downloads images, icons, and other assets
5. **Output Generation**: Creates a complete React project structure

## 📁 Expected Output Structure

```
output/
├── components/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Header.tsx
│   └── index.ts
├── assets/
│   ├── logo.png
│   └── icons/
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## 🔧 Configuration Options

The tool supports various configuration options:

```bash
# Different styling frameworks
npm run dev -- <figma-url> --style tailwind    # Default
npm run dev -- <figma-url> --style css         # CSS Modules
npm run dev -- <figma-url> --style styled-components

# Custom output directory
npm run dev -- <figma-url> --output ./my-components

# Enable debug mode
npm run dev -- <figma-url> --debug

# JavaScript instead of TypeScript
npm run dev -- <figma-url> --no-typescript
```

## 🆘 Troubleshooting

### Common Issues:

1. **"Invalid Figma token"**
   - Make sure your token is correct and has access to the file
   - Check that the file is public or you have access to it

2. **"OpenRouter API error"**
   - Your OpenRouter key is already configured
   - Check your OpenRouter account balance if needed

3. **"File not found"**
   - Make sure the Figma URL is correct
   - Ensure the file is public or you have access

### Getting Help:

If you encounter issues:
1. Enable debug mode: `--debug`
2. Check the console output for detailed error messages
3. Verify your API keys are correctly set in the `.env` file

## 🎉 Ready to Use!

Once you add your Figma access token, the tool will be fully functional and ready to convert any Figma design to React components with AI-powered accuracy!

---

**Next Step**: Get your Figma access token and add it to the `.env` file, then you're ready to convert designs! 🚀
