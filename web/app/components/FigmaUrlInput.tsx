'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, HelpCircle, ExternalLink, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'

interface FigmaUrlInputProps {
  onSubmit: (url: string) => void
}

export default function FigmaUrlInput({ onSubmit }: FigmaUrlInputProps) {
  const [url, setUrl] = useState('')
  const [isValidating, setIsValidating] = useState(false)

  const validateFigmaUrl = (url: string): boolean => {
    const figmaUrlPattern = /^https:\/\/(www\.)?figma\.com\/(file|design|proto)\/[a-zA-Z0-9]+/
    return figmaUrlPattern.test(url)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!url.trim()) {
      toast.error('Please enter a Figma URL')
      return
    }

    if (!validateFigmaUrl(url)) {
      toast.error('Please enter a valid Figma URL')
      return
    }

    setIsValidating(true)
    
    // Simulate validation delay
    setTimeout(() => {
      setIsValidating(false)
      onSubmit(url)
      toast.success('Figma URL validated successfully!')
    }, 1000)
  }

  const handleExampleClick = (exampleUrl: string) => {
    setUrl(exampleUrl)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center space-x-2 bg-dark-card px-4 py-2 rounded-full border border-dark-border mb-6">
          <Sparkles className="w-4 h-4 text-figma-purple" />
          <span className="text-sm text-dark-muted">AI-Powered Design to Code</span>
        </div>
        
        <h1 className="text-5xl font-bold mb-6">
          <span className="gradient-text">Transform Figma Designs</span>
          <br />
          <span className="text-white">into React Components</span>
        </h1>
        
        <p className="text-xl text-dark-muted max-w-2xl mx-auto mb-8">
          Convert your Figma designs to production-ready React code in seconds. 
          No setup required - just paste your Figma URL and watch the magic happen.
        </p>
      </motion.div>

      {/* URL Input Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="bg-dark-card border border-dark-border rounded-2xl p-8 mb-8"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="figma-url" className="block text-sm font-medium text-white mb-3">
              Figma Design URL
            </label>
            <div className="relative">
              <input
                id="figma-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.figma.com/file/abc123/My-Design?node-id=1%3A2"
                className="w-full px-4 py-4 bg-dark-bg border border-dark-border rounded-lg text-white placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-figma-purple focus:border-transparent transition-all duration-200"
                disabled={isValidating}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                <svg className="w-5 h-5 text-dark-muted" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.02s-1.354-3.02-3.019-3.02h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.015-4.49-4.491S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148z"/>
                </svg>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isValidating || !url.trim()}
            className="w-full bg-gradient-figma text-white font-semibold py-4 px-6 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
          >
            {isValidating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Validating URL...</span>
              </>
            ) : (
              <>
                <span>Convert to React</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Help Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="bg-dark-card border border-dark-border rounded-xl p-6"
      >
        <div className="flex items-start space-x-3">
          <HelpCircle className="w-5 h-5 text-figma-blue mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-white mb-2">How to get a Figma URL?</h3>
            <ol className="text-sm text-dark-muted space-y-1 list-decimal list-inside">
              <li>Open your design in Figma</li>
              <li>Right-click on the frame you want to convert</li>
              <li>Select "Copy/Paste as" → "Copy link to selection"</li>
              <li>Paste the URL above and click "Convert to React"</li>
            </ol>
            <div className="mt-4 flex items-center space-x-2">
              <ExternalLink className="w-4 h-4 text-figma-blue" />
              <a 
                href="https://help.figma.com/hc/en-us/articles/360040531773-Share-files-and-prototypes" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-figma-blue hover:underline"
              >
                Learn more about sharing Figma files
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
