'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Settings, Code, Palette, FileText } from 'lucide-react'
import { ConversionConfig } from '../types'

interface ConfigurationPanelProps {
  figmaUrl: string
  onSubmit: (config: ConversionConfig) => void
  onBack: () => void
}

export default function ConfigurationPanel({ figmaUrl, onSubmit, onBack }: ConfigurationPanelProps) {
  const [config, setConfig] = useState<ConversionConfig>({
    style: 'tailwind',
    typescript: true,
    outputDirectory: './output',
    figmaToken: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(config)
  }

  const styleOptions = [
    {
      value: 'tailwind',
      label: 'Tailwind CSS',
      description: 'Utility-first CSS framework',
      icon: '🎨',
      recommended: true,
    },
    {
      value: 'css',
      label: 'CSS Modules',
      description: 'Scoped CSS with modules',
      icon: '📝',
    },
    {
      value: 'styled-components',
      label: 'Styled Components',
      description: 'CSS-in-JS with styled-components',
      icon: '💅',
    },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-dark-muted hover:text-white transition-colors duration-200 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to URL input</span>
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <Settings className="w-6 h-6 text-figma-purple" />
          <h1 className="text-3xl font-bold text-white">Configuration</h1>
        </div>
        
        <p className="text-dark-muted">
          Customize how your Figma design will be converted to React components
        </p>
      </motion.div>

      {/* Figma URL Preview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="bg-dark-card border border-dark-border rounded-xl p-4 mb-8"
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-figma rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491z"/>
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-dark-muted">Figma Design URL</p>
            <p className="text-white truncate">{figmaUrl}</p>
          </div>
        </div>
      </motion.div>

      {/* Configuration Form */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        onSubmit={handleSubmit}
        className="space-y-8"
      >
        {/* Figma Access Token */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <svg className="w-5 h-5 text-figma-orange" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
            </svg>
            <h3 className="text-lg font-semibold text-white">Figma Access Token</h3>
            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded">Required</span>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="figmaToken" className="block text-sm font-medium text-dark-muted mb-2">
                Personal Access Token
              </label>
              <input
                type="password"
                id="figmaToken"
                value={config.figmaToken}
                onChange={(e) => setConfig({ ...config, figmaToken: e.target.value })}
                placeholder="figd_..."
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-figma-purple focus:border-transparent"
                required
              />
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h4 className="text-blue-400 font-medium mb-2">How to get your Figma token:</h4>
              <ol className="text-sm text-dark-muted space-y-1 list-decimal list-inside">
                <li>Go to <a href="https://www.figma.com/settings" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Figma Settings</a></li>
                <li>Click on "Account" tab</li>
                <li>Scroll down to "Personal Access Tokens"</li>
                <li>Click "Create new token"</li>
                <li>Copy the token and paste it here</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Styling Framework */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Palette className="w-5 h-5 text-figma-blue" />
            <h3 className="text-lg font-semibold text-white">Styling Framework</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {styleOptions.map((option) => (
              <label
                key={option.value}
                className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200 ${
                  config.style === option.value
                    ? 'border-figma-purple bg-figma-purple/10'
                    : 'border-dark-border hover:border-dark-border/60'
                }`}
              >
                <input
                  type="radio"
                  name="style"
                  value={option.value}
                  checked={config.style === option.value}
                  onChange={(e) => setConfig({ ...config, style: e.target.value as any })}
                  className="sr-only"
                />
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">{option.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-white">{option.label}</span>
                      {option.recommended && (
                        <span className="px-2 py-1 text-xs bg-figma-green/20 text-figma-green rounded-full">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-dark-muted mt-1">{option.description}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* TypeScript Option */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Code className="w-5 h-5 text-figma-blue" />
            <h3 className="text-lg font-semibold text-white">Code Generation</h3>
          </div>
          
          <label className="flex items-center space-x-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.typescript}
              onChange={(e) => setConfig({ ...config, typescript: e.target.checked })}
              className="w-5 h-5 text-figma-purple bg-dark-bg border-dark-border rounded focus:ring-figma-purple focus:ring-2"
            />
            <div>
              <span className="font-medium text-white">Generate TypeScript code</span>
              <p className="text-sm text-dark-muted">
                Include type definitions and interfaces for better development experience
              </p>
            </div>
          </label>
        </div>

        {/* Output Directory */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="w-5 h-5 text-figma-blue" />
            <h3 className="text-lg font-semibold text-white">Output Settings</h3>
          </div>
          
          <div>
            <label htmlFor="output-dir" className="block text-sm font-medium text-white mb-2">
              Output Directory
            </label>
            <input
              id="output-dir"
              type="text"
              value={config.outputDirectory}
              onChange={(e) => setConfig({ ...config, outputDirectory: e.target.value })}
              className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-white placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-figma-purple focus:border-transparent"
              placeholder="./output"
            />
            <p className="text-sm text-dark-muted mt-2">
              Directory where generated components will be saved
            </p>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-6">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 text-dark-muted hover:text-white transition-colors duration-200"
          >
            Back
          </button>
          
          <button
            type="submit"
            className="bg-gradient-figma text-white font-semibold py-3 px-8 rounded-lg hover:opacity-90 transition-all duration-200 flex items-center space-x-2"
          >
            <span>Start Conversion</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.form>
    </div>
  )
}
