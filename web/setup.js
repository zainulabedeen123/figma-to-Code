#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🎨 Setting up Figma to React AI Converter Web Frontend...\n');

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
  console.error('❌ Please run this script from the web directory');
  process.exit(1);
}

// Check if parent CLI exists
const parentDir = path.join(__dirname, '..');
const cliPath = path.join(parentDir, 'src', 'cli.ts');

if (!fs.existsSync(cliPath)) {
  console.error('❌ CLI tool not found. Please make sure the main project is set up in the parent directory.');
  process.exit(1);
}

try {
  console.log('📦 Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('\n✅ Dependencies installed successfully!');
  
  // Create .env.local if it doesn't exist
  const envPath = path.join(__dirname, '.env.local');
  if (!fs.existsSync(envPath)) {
    console.log('🔧 Creating environment configuration...');
    
    const envContent = `# Figma to React AI Converter - Environment Configuration

# OpenRouter API Key (already configured)
OPENROUTER_API_KEY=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

# Figma OAuth App (already configured for public access)
FIGMA_CLIENT_ID=sQwIb31CKhAYRFhmIQ2aGx
FIGMA_CLIENT_SECRET=EFjse3hGPi5GdogvDtRxiJSMloa2Fn

# Backend URL (optional)
BACKEND_URL=http://localhost:3001
`;
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Environment file created');
  }
  
  // Create temp directory for conversions
  const tempDir = path.join(__dirname, 'temp');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
    console.log('✅ Temp directory created');
  }
  
  console.log('\n🎉 Setup complete! You can now start the development server:\n');
  console.log('   npm run dev\n');
  console.log('🌐 The web app will be available at: http://localhost:3000');
  console.log('📚 Check the README.md for more information\n');
  
  // Ask if user wants to start the dev server
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('🚀 Would you like to start the development server now? (y/N): ', (answer) => {
    if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
      console.log('\n🚀 Starting development server...\n');
      execSync('npm run dev', { stdio: 'inherit' });
    } else {
      console.log('\n👋 Run "npm run dev" when you\'re ready to start!');
    }
    rl.close();
  });
  
} catch (error) {
  console.error('\n❌ Setup failed:', error.message);
  console.error('\nPlease check the error above and try again.');
  process.exit(1);
}
