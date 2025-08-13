export interface ConversionConfig {
  style: 'tailwind' | 'css' | 'styled-components'
  typescript: boolean
  outputDirectory: string
  figmaToken?: string
  aiModel?: string
  maxTokens?: number
  temperature?: number
}

export interface ConversionResult {
  success: boolean
  components?: GeneratedComponent[]
  assets?: Asset[]
  metadata?: ConversionMetadata
  downloadUrl?: string
  // Error fields
  error?: string
  details?: string
  suggestion?: string
  figmaUrl?: string
  isFrameUrl?: boolean
  frameDetected?: boolean
}

export interface GeneratedComponent {
  name: string
  code: string
  type: 'component' | 'page' | 'layout'
  dependencies: string[]
  props?: ComponentProp[]
}

export interface ComponentProp {
  name: string
  type: string
  required: boolean
  description?: string
  defaultValue?: string
}

export interface Asset {
  name: string
  url: string
  type: 'image' | 'icon' | 'font'
  size: number
  format: string
}

export interface ConversionMetadata {
  figmaFileId: string
  figmaFileName: string
  convertedAt: string
  totalComponents: number
  totalAssets: number
  estimatedTokens: number
  conversionTime: number
}

export interface ConversionProgress {
  step: string
  progress: number
  message: string
  isComplete: boolean
  error?: string
}
