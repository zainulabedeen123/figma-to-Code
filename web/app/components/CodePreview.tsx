'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Download, Eye, Code, CheckCircle, ExternalLink, RefreshCw, AlertCircle, Info } from 'lucide-react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import toast from 'react-hot-toast'
import { ConversionResult } from '../types'

interface CodePreviewProps {
  result: ConversionResult
  onStartOver: () => void
}

export default function CodePreview({ result, onStartOver }: CodePreviewProps) {
  const [activeTab, setActiveTab] = useState(0)
  const [viewMode, setViewMode] = useState<'code' | 'preview'>('code')

  const handleCopy = () => {
    toast.success('Code copied to clipboard!')
  }

  const handleDownload = () => {
    if (result.downloadUrl) {
      window.open(result.downloadUrl, '_blank')
    } else {
      toast.error('Download not available')
    }
  }

  // Handle error state
  if (!result.success) {
    return (
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-dark-card border border-red-500/20 rounded-xl p-8"
        >
          <div className="flex items-start space-x-4">
            <AlertCircle className="w-8 h-8 text-red-400 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white mb-2">
                {result.error || 'Conversion Failed'}
              </h1>

              {result.details && (
                <div className="bg-dark-bg rounded-lg p-4 mb-4">
                  <p className="text-dark-muted text-sm font-mono">{result.details}</p>
                </div>
              )}

              {result.suggestion && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-blue-400 font-medium mb-2">How to fix this:</h3>
                      <div className="text-dark-muted text-sm whitespace-pre-line">
                        {result.suggestion}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {result.frameDetected && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-6">
                  <div className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-green-400 font-medium mb-2">Good news!</h3>
                      <p className="text-dark-muted text-sm">
                        We detected that you're using a frame URL (with node-id), which is the correct format.
                        The issue is just that the Figma file needs to be made public.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex space-x-4">
                <button
                  onClick={onStartOver}
                  className="px-6 py-3 bg-figma-purple text-white rounded-lg hover:bg-figma-purple/80 transition-colors"
                >
                  Try Again
                </button>

                <button
                  onClick={() => {
                    // Copy demo URL to clipboard
                    navigator.clipboard.writeText('test-demo')
                    toast.success('Demo URL copied! Paste it in the Figma URL field.')
                  }}
                  className="px-6 py-3 bg-dark-border text-white rounded-lg hover:bg-dark-border/80 transition-colors"
                >
                  Try Demo Mode
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <CheckCircle className="w-6 h-6 text-figma-green" />
              <h1 className="text-3xl font-bold text-white">Conversion Complete!</h1>
            </div>
            <p className="text-dark-muted">
              Your Figma design has been successfully converted to React components
            </p>
          </div>
          
          <button
            onClick={onStartOver}
            className="flex items-center space-x-2 px-4 py-2 text-dark-muted hover:text-white border border-dark-border rounded-lg hover:border-dark-border/60 transition-all duration-200"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Convert Another</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-green">{result.components.length}</div>
            <div className="text-sm text-dark-muted">Components</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-blue">{result.assets.length}</div>
            <div className="text-sm text-dark-muted">Assets</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-orange">{result.metadata.estimatedTokens}</div>
            <div className="text-sm text-dark-muted">AI Tokens</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-lg p-4">
            <div className="text-2xl font-bold text-figma-purple">{result.metadata.conversionTime}s</div>
            <div className="text-sm text-dark-muted">Time Taken</div>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex items-center space-x-4 mb-8"
      >
        <button
          onClick={handleDownload}
          className="bg-gradient-figma text-white font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-all duration-200 flex items-center space-x-2"
        >
          <Download className="w-5 h-5" />
          <span>Download All Files</span>
        </button>
        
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

      {/* Component Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="bg-dark-card border border-dark-border rounded-xl overflow-hidden"
      >
        {/* Tab Headers */}
        <div className="border-b border-dark-border">
          <div className="flex overflow-x-auto">
            {result.components.map((component, index) => (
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
          {result.components[activeTab] && (
            <div>
              {/* Component Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {result.components[activeTab].name}
                  </h3>
                  <p className="text-sm text-dark-muted">
                    {result.components[activeTab].dependencies.length} dependencies
                  </p>
                </div>
                
                <CopyToClipboard
                  text={result.components[activeTab].code}
                  onCopy={handleCopy}
                >
                  <button className="flex items-center space-x-2 px-4 py-2 bg-dark-bg border border-dark-border rounded-lg hover:border-figma-purple transition-all duration-200">
                    <Copy className="w-4 h-4" />
                    <span>Copy Code</span>
                  </button>
                </CopyToClipboard>
              </div>

              {/* Code Display */}
              {viewMode === 'code' ? (
                <div className="bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-dark-border">
                    <span className="text-sm text-dark-muted">
                      {result.components[activeTab].name}.tsx
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                  </div>
                  <pre className="p-4 overflow-x-auto text-sm">
                    <code className="text-white">
                      {result.components[activeTab].code}
                    </code>
                  </pre>
                </div>
              ) : (
                <div className="bg-white border border-dark-border rounded-lg p-8 min-h-[400px] flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <Eye className="w-12 h-12 mx-auto mb-4" />
                    <p>Component preview will be available soon</p>
                    <p className="text-sm">Use the code tab to view the generated component</p>
                  </div>
                </div>
              )}

              {/* Component Props */}
              {result.components[activeTab].props && result.components[activeTab].props!.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-white mb-3">Props</h4>
                  <div className="bg-dark-bg border border-dark-border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-dark-card">
                        <tr>
                          <th className="px-4 py-2 text-left text-dark-muted">Name</th>
                          <th className="px-4 py-2 text-left text-dark-muted">Type</th>
                          <th className="px-4 py-2 text-left text-dark-muted">Required</th>
                          <th className="px-4 py-2 text-left text-dark-muted">Default</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.components[activeTab].props!.map((prop, index) => (
                          <tr key={index} className="border-t border-dark-border">
                            <td className="px-4 py-2 text-white font-mono">{prop.name}</td>
                            <td className="px-4 py-2 text-figma-blue font-mono">{prop.type}</td>
                            <td className="px-4 py-2">
                              {prop.required ? (
                                <span className="text-figma-red">Required</span>
                              ) : (
                                <span className="text-dark-muted">Optional</span>
                              )}
                            </td>
                            <td className="px-4 py-2 text-dark-muted font-mono">
                              {prop.defaultValue || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Assets Section */}
      {result.assets.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-8"
        >
          <h2 className="text-xl font-semibold text-white mb-4">Downloaded Assets</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {result.assets.map((asset, index) => (
              <div
                key={index}
                className="bg-dark-card border border-dark-border rounded-lg p-4 text-center"
              >
                <div className="w-12 h-12 bg-dark-bg rounded-lg flex items-center justify-center mx-auto mb-2">
                  {asset.type === 'image' ? '🖼️' : asset.type === 'icon' ? '🎨' : '📄'}
                </div>
                <p className="text-sm text-white truncate">{asset.name}</p>
                <p className="text-xs text-dark-muted">{asset.format.toUpperCase()}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
