'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import FigmaUrlInput from './components/FigmaUrlInput'
import ConfigurationPanel from './components/ConfigurationPanel'
import ConversionProgress from './components/ConversionProgress'
import CodePreview from './components/CodePreview'
import { ConversionConfig, ConversionResult } from './types'

export default function Home() {
  const [step, setStep] = useState<'input' | 'config' | 'converting' | 'result'>('input')
  const [figmaUrl, setFigmaUrl] = useState('')
  const [config, setConfig] = useState<ConversionConfig>({
    style: 'tailwind',
    typescript: true,
    outputDirectory: './output',
  })
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [isConverting, setIsConverting] = useState(false)

  const handleUrlSubmit = (url: string) => {
    setFigmaUrl(url)
    setStep('config')
  }

  const handleConfigSubmit = async (newConfig: ConversionConfig) => {
    setConfig(newConfig)
    setStep('converting')
    setIsConverting(true)

    try {
      // Call your backend API here
      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          figmaUrl,
          config: newConfig,
        }),
      })

      if (!response.ok) {
        throw new Error('Conversion failed')
      }

      const conversionResult = await response.json()
      setResult(conversionResult)
      setStep('result')
    } catch (error: any) {
      console.error('Conversion error:', error)

      // Show detailed error information
      if (error.message && error.message.includes('400')) {
        // Try to get the error details from the response
        try {
          const errorResponse = await fetch('/api/convert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ figmaUrl, config })
          })
          const errorData = await errorResponse.json()

          setResult({
            success: false,
            error: errorData.error || 'Conversion failed',
            details: errorData.details || error.message,
            suggestion: errorData.suggestion || 'Please check your Figma URL and try again.',
            figmaUrl: errorData.figmaUrl,
            isFrameUrl: errorData.isFrameUrl,
            frameDetected: errorData.frameDetected
          })
        } catch {
          setResult({
            success: false,
            error: 'Conversion failed',
            details: error.message,
            suggestion: 'Please check your Figma URL and try again.'
          })
        }
      } else {
        setResult({
          success: false,
          error: 'Conversion failed',
          details: error.message,
          suggestion: 'Please check your Figma URL and try again.'
        })
      }

      setStep('result')
    } finally {
      setIsConverting(false)
    }
  }

  const handleStartOver = () => {
    setStep('input')
    setFigmaUrl('')
    setResult(null)
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-figma rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.02s-1.354-3.02-3.019-3.02h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.015-4.49-4.491S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.02s1.354 3.02 3.019 3.02h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148z"/>
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Figma to React AI</h1>
                <p className="text-sm text-dark-muted">Convert designs to code instantly</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-dark-muted">
              <Sparkles className="w-4 h-4" />
              <span>Powered by QWEN 3 Coder</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {step === 'input' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <FigmaUrlInput onSubmit={handleUrlSubmit} />
          </motion.div>
        )}

        {step === 'config' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ConfigurationPanel
              figmaUrl={figmaUrl}
              onSubmit={handleConfigSubmit}
              onBack={() => setStep('input')}
            />
          </motion.div>
        )}

        {step === 'converting' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ConversionProgress figmaUrl={figmaUrl} config={config} />
          </motion.div>
        )}

        {step === 'result' && result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <CodePreview
              result={result}
              onStartOver={handleStartOver}
            />
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-dark-muted">
            <p>© 2024 Figma to React AI Converter. Built with ❤️ and AI.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
