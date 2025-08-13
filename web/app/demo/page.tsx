'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Play, Code, Eye, Download, Copy } from 'lucide-react'
import Link from 'next/link'
import { ConversionResult } from '../types'

// Mock data for demo
const mockResult: ConversionResult = {
  success: true,
  components: [
    {
      name: 'Button',
      code: `interface ButtonProps {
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
      className={\`\${baseClasses} \${sizeClasses[size]} \${variantClasses[variant]} \${className}\`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}`,
      type: 'component',
      dependencies: ['react'],
      props: [
        { name: 'className', type: 'string', required: false, defaultValue: "''", description: 'Additional CSS classes' },
        { name: 'children', type: 'React.ReactNode', required: false, description: 'Button content' },
        { name: 'onClick', type: '() => void', required: false, description: 'Click handler' },
        { name: 'disabled', type: 'boolean', required: false, defaultValue: 'false', description: 'Disable the button' },
        { name: 'size', type: "'small' | 'medium' | 'large'", required: false, defaultValue: "'medium'", description: 'Button size' },
        { name: 'variant', type: "'primary' | 'secondary' | 'outline'", required: false, defaultValue: "'primary'", description: 'Button style variant' },
      ],
    },
    {
      name: 'Card',
      code: `interface CardProps {
  className?: string;
  children?: React.ReactNode;
  title?: string;
  subtitle?: string;
  image?: string;
  actions?: React.ReactNode;
}

export default function Card({
  className = '',
  children,
  title,
  subtitle,
  image,
  actions,
}: CardProps) {
  return (
    <div className={\`bg-white rounded-xl shadow-lg overflow-hidden \${className}\`}>
      {image && (
        <div className="aspect-video w-full overflow-hidden">
          <img 
            src={image} 
            alt={title || 'Card image'} 
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-6">
        {title && (
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {title}
          </h3>
        )}
        
        {subtitle && (
          <p className="text-gray-600 mb-4">
            {subtitle}
          </p>
        )}
        
        {children && (
          <div className="mb-4">
            {children}
          </div>
        )}
        
        {actions && (
          <div className="flex items-center justify-between">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}`,
      type: 'component',
      dependencies: ['react'],
      props: [
        { name: 'className', type: 'string', required: false, defaultValue: "''", description: 'Additional CSS classes' },
        { name: 'children', type: 'React.ReactNode', required: false, description: 'Card content' },
        { name: 'title', type: 'string', required: false, description: 'Card title' },
        { name: 'subtitle', type: 'string', required: false, description: 'Card subtitle' },
        { name: 'image', type: 'string', required: false, description: 'Card image URL' },
        { name: 'actions', type: 'React.ReactNode', required: false, description: 'Action buttons or links' },
      ],
    },
  ],
  assets: [
    { name: 'logo.png', url: '/demo/logo.png', type: 'image', size: 15420, format: 'png' },
    { name: 'icon-home.svg', url: '/demo/icon-home.svg', type: 'icon', size: 2340, format: 'svg' },
    { name: 'icon-user.svg', url: '/demo/icon-user.svg', type: 'icon', size: 1890, format: 'svg' },
    { name: 'background.jpg', url: '/demo/background.jpg', type: 'image', size: 89560, format: 'jpg' },
  ],
  metadata: {
    figmaFileId: 'demo123456',
    figmaFileName: 'Demo Design System',
    convertedAt: new Date().toISOString(),
    totalComponents: 2,
    totalAssets: 4,
    estimatedTokens: 1847,
    conversionTime: 42,
  },
  downloadUrl: '/demo/download.zip',
}

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState(0)
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('code')

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link 
              href="/"
              className="flex items-center space-x-2 text-dark-muted hover:text-white transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Converter</span>
            </Link>
            
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-figma rounded-lg flex items-center justify-center">
                <Play className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Live Demo</h1>
                <p className="text-sm text-dark-muted">See the converter in action</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Demo Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-2 bg-dark-card px-4 py-2 rounded-full border border-dark-border mb-6">
            <Play className="w-4 h-4 text-figma-green" />
            <span className="text-sm text-dark-muted">Interactive Demo</span>
          </div>
          
          <h1 className="text-4xl font-bold mb-4">
            <span className="gradient-text">See the Magic</span>
            <br />
            <span className="text-white">in Action</span>
          </h1>
          
          <p className="text-xl text-dark-muted max-w-2xl mx-auto">
            This is what your converted Figma design would look like. 
            Real components with clean code, ready to use in your project.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-green">{mockResult.components.length}</div>
            <div className="text-sm text-dark-muted">Components</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-blue">{mockResult.assets.length}</div>
            <div className="text-sm text-dark-muted">Assets</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-orange">{mockResult.metadata.estimatedTokens}</div>
            <div className="text-sm text-dark-muted">AI Tokens</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-purple">{mockResult.metadata.conversionTime}s</div>
            <div className="text-sm text-dark-muted">Time Taken</div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex items-center space-x-4 mb-8"
        >
          <Link
            href="/"
            className="bg-gradient-figma text-white font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-all duration-200 flex items-center space-x-2"
          >
            <span>Try with Your Design</span>
          </Link>
          
          <div className="flex items-center bg-dark-card border border-dark-border rounded-lg p-1">
            <button
              onClick={() => setViewMode('code')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                viewMode === 'code'
                  ? 'bg-figma-purple text-white'
                  : 'text-dark-muted hover:text-white'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>Code</span>
            </button>
            <button
              onClick={() => setViewMode('preview')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
                viewMode === 'preview'
                  ? 'bg-figma-purple text-white'
                  : 'text-dark-muted hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </button>
          </div>
        </motion.div>

        {/* Component Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="bg-dark-card border border-dark-border rounded-xl overflow-hidden"
        >
          {/* Tab Headers */}
          <div className="border-b border-dark-border">
            <div className="flex overflow-x-auto">
              {mockResult.components.map((component, index) => (
                <button
                  key={component.name}
                  onClick={() => setActiveTab(index)}
                  className={`px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-200 ${
                    activeTab === index
                      ? 'border-figma-purple text-figma-purple bg-figma-purple/5'
                      : 'border-transparent text-dark-muted hover:text-white'
                  }`}
                >
                  {component.name}
                  <span className="ml-2 px-2 py-1 text-xs bg-dark-bg rounded-full">
                    {component.type}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {mockResult.components[activeTab] && (
              <div>
                {/* Component Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {mockResult.components[activeTab].name}
                    </h3>
                    <p className="text-sm text-dark-muted">
                      {mockResult.components[activeTab].dependencies.length} dependencies
                    </p>
                  </div>
                  
                  <button className="flex items-center space-x-2 px-4 py-2 bg-dark-bg border border-dark-border rounded-lg hover:border-figma-purple transition-all duration-200">
                    <Copy className="w-4 h-4" />
                    <span>Copy Code</span>
                  </button>
                </div>

                {/* Code Display */}
                <div className="bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-dark-border">
                    <span className="text-sm text-dark-muted">
                      {mockResult.components[activeTab].name}.tsx
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                  </div>
                  <pre className="p-4 overflow-x-auto text-sm max-h-96">
                    <code className="text-white">
                      {mockResult.components[activeTab].code}
                    </code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="text-center mt-12"
        >
          <h2 className="text-2xl font-bold text-white mb-4">
            Ready to convert your own designs?
          </h2>
          <p className="text-dark-muted mb-6">
            Get production-ready React components from any public Figma design in seconds.
          </p>
          <Link
            href="/"
            className="inline-flex items-center space-x-2 bg-gradient-figma text-white font-semibold py-3 px-8 rounded-lg hover:opacity-90 transition-all duration-200"
          >
            <span>Start Converting</span>
          </Link>
        </motion.div>
      </main>
    </div>
  )
}
