'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Circle, Loader2, Sparkles, Code, Download, Palette } from 'lucide-react'
import { ConversionConfig } from '../types'

interface ConversionProgressProps {
  figmaUrl: string
  config: ConversionConfig
}

interface ProgressStep {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  status: 'pending' | 'active' | 'completed' | 'error'
}

export default function ConversionProgress({ figmaUrl, config }: ConversionProgressProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)

  const steps: ProgressStep[] = [
    {
      id: 'validate',
      title: 'Validating Figma URL',
      description: 'Checking if the design is accessible and parsing the URL',
      icon: <Circle className="w-5 h-5" />,
      status: 'pending',
    },
    {
      id: 'fetch',
      title: 'Fetching Design Data',
      description: 'Downloading design elements, layers, and assets from Figma',
      icon: <Download className="w-5 h-5" />,
      status: 'pending',
    },
    {
      id: 'analyze',
      title: 'Analyzing Design Structure',
      description: 'Understanding components, layout, and design patterns',
      icon: <Sparkles className="w-5 h-5" />,
      status: 'pending',
    },
    {
      id: 'generate',
      title: 'Generating React Code',
      description: 'Creating components with AI-powered code generation',
      icon: <Code className="w-5 h-5" />,
      status: 'pending',
    },
    {
      id: 'style',
      title: 'Applying Styles',
      description: `Generating ${config.style} styles and responsive design`,
      icon: <Palette className="w-5 h-5" />,
      status: 'pending',
    },
  ]

  const [progressSteps, setProgressSteps] = useState(steps)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          // Update step status
          setProgressSteps((prevSteps) => 
            prevSteps.map((step, index) => ({
              ...step,
              status: index < prev ? 'completed' : index === prev ? 'active' : 'pending'
            }))
          )
          
          // Update progress bar
          setProgress(((prev + 1) / steps.length) * 100)
          
          return prev + 1
        } else {
          // All steps completed
          setProgressSteps((prevSteps) => 
            prevSteps.map((step) => ({ ...step, status: 'completed' }))
          )
          setProgress(100)
          clearInterval(timer)
          return prev
        }
      })
    }, 2000) // 2 seconds per step

    return () => clearInterval(timer)
  }, [])

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center space-x-2 bg-dark-card px-4 py-2 rounded-full border border-dark-border mb-6">
          <Loader2 className="w-4 h-4 text-figma-purple animate-spin" />
          <span className="text-sm text-dark-muted">Converting your design...</span>
        </div>
        
        <h1 className="text-4xl font-bold text-white mb-4">
          AI is working its magic ✨
        </h1>
        
        <p className="text-xl text-dark-muted max-w-2xl mx-auto">
          Your Figma design is being transformed into production-ready React components. 
          This usually takes 30-60 seconds.
        </p>
      </motion.div>

      {/* Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-dark-card border border-dark-border rounded-xl p-6 mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-white">Overall Progress</span>
          <span className="text-sm text-dark-muted">{Math.round(progress)}%</span>
        </div>
        
        <div className="w-full bg-dark-bg rounded-full h-2">
          <motion.div
            className="bg-gradient-figma h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </motion.div>

      {/* Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="space-y-4"
      >
        {progressSteps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={`bg-dark-card border rounded-xl p-6 transition-all duration-300 ${
              step.status === 'active'
                ? 'border-figma-purple bg-figma-purple/5'
                : step.status === 'completed'
                ? 'border-figma-green bg-figma-green/5'
                : 'border-dark-border'
            }`}
          >
            <div className="flex items-center space-x-4">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                step.status === 'active'
                  ? 'bg-figma-purple text-white'
                  : step.status === 'completed'
                  ? 'bg-figma-green text-white'
                  : 'bg-dark-bg text-dark-muted'
              }`}>
                {step.status === 'active' ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : step.status === 'completed' ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  step.icon
                )}
              </div>
              
              <div className="flex-1">
                <h3 className={`font-semibold ${
                  step.status === 'completed' ? 'text-figma-green' : 'text-white'
                }`}>
                  {step.title}
                </h3>
                <p className="text-sm text-dark-muted mt-1">
                  {step.description}
                </p>
              </div>
              
              {step.status === 'active' && (
                <div className="flex-shrink-0">
                  <div className="animate-pulse w-2 h-2 bg-figma-purple rounded-full"></div>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Configuration Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="bg-dark-card border border-dark-border rounded-xl p-6 mt-8"
      >
        <h3 className="font-semibold text-white mb-4">Conversion Settings</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-dark-muted">Framework</span>
            <p className="text-white font-medium capitalize">{config.style}</p>
          </div>
          <div>
            <span className="text-dark-muted">Language</span>
            <p className="text-white font-medium">{config.typescript ? 'TypeScript' : 'JavaScript'}</p>
          </div>
          <div>
            <span className="text-dark-muted">Output</span>
            <p className="text-white font-medium">{config.outputDirectory}</p>
          </div>
          <div>
            <span className="text-dark-muted">AI Model</span>
            <p className="text-white font-medium">QWEN 3 Coder</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
