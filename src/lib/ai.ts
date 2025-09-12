// Enhanced AI service library with improved error handling, caching, and performance

export interface CareerRecommendationInput {
  currentRole?: string
  experienceLevel: string
  industry?: string
  skills: string[]
  careerGoals?: string
  salaryExpectations?: number
  location?: string
  workStylePreferences?: Record<string, any>
  // Enhanced intent-based fields
  careerIntent?: 'current_role' | 'career_change' | 'next_level' | 'skill_development'
  intentAnswers?: Record<string, string>
  preferences?: {
    remote?: boolean
    relocation?: boolean
    companySize?: 'startup' | 'small' | 'medium' | 'large' | 'enterprise'
    workCulture?: string[]
  }
}

export interface CareerRecommendation {
  id?: string
  jobTitle: string
  companyType: string
  industry: string
  skillsRequired: string[]
  skillsToDevelop: string[]
  matchScore: number
  salaryRange: { min: number; max: number }
  growthPotential: number
  marketDemand: number
  reasoning: string
  learningPath?: {
    courses: string[]
    certifications: string[]
    timeline: string
    estimatedDuration?: string
    difficulty?: 'beginner' | 'intermediate' | 'advanced'
  }
  // Enhanced fields
  actionSteps?: string[]
  timeCommitment?: string
  difficultyLevel?: 'easy' | 'moderate' | 'challenging'
  remoteCompatible?: boolean
  locationFlexibility?: string[]
}

export interface AssessmentQuestion {
  question: string
  options: string[]
  category: string
  weight?: number
}

export interface AIResponse<T> {
  data: T
  cached: boolean
  timestamp: string
  processingTime?: number
  aiConfidence?: number
  source: 'cache' | 'api'
}

// Enhanced cache implementation with intelligent TTL and compression
class EnhancedAICache {
  private cache = new Map<string, { 
    data: any
    expiry: number
    hits: number
    lastAccessed: number
    size: number
  }>()
  private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes
  private readonly MAX_CACHE_SIZE = 100 // Max items
  private readonly MAX_MEMORY_MB = 10 // Max 10MB cache

  set(key: string, data: any, ttl = this.DEFAULT_TTL): void {
    // Cleanup old entries if cache is getting too large
    this.cleanup()

    const serialized = JSON.stringify(data)
    const size = new Blob([serialized]).size

    this.cache.set(key, {
      data,
      expiry: Date.now() + ttl,
      hits: 0,
      lastAccessed: Date.now(),
      size
    })
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key)
    if (!item || Date.now() > item.expiry) {
      this.cache.delete(key)
      return null
    }

    // Update access metrics
    item.hits++
    item.lastAccessed = Date.now()
    
    return item.data as T
  }

  private cleanup(): void {
    // Remove expired entries
    const now = Date.now()
    const expiredKeys: string[] = []
    
    // Convert to array to avoid iterator issues
    const entries = Array.from(this.cache.entries())
    
    for (const [key, item] of entries) {
      if (now > item.expiry) {
        expiredKeys.push(key)
      }
    }
    
    // Remove expired keys
    for (const key of expiredKeys) {
      this.cache.delete(key)
    }

    // If still too large, remove least recently used items
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const sortedEntries = Array.from(this.cache.entries())
        .sort(([,a], [,b]) => a.lastAccessed - b.lastAccessed)
      
      // Remove oldest 25%
      const toRemove = Math.floor(sortedEntries.length * 0.25)
      for (let i = 0; i < toRemove; i++) {
        this.cache.delete(sortedEntries[i][0])
      }
    }

    // Memory-based cleanup
    const allEntries = Array.from(this.cache.values())
    const totalSize = allEntries.reduce((sum, item) => sum + item.size, 0)
    
    if (totalSize > this.MAX_MEMORY_MB * 1024 * 1024) {
      const sortedByValue = Array.from(this.cache.entries())
        .sort(([,a], [,b]) => (a.hits / Math.max(1, (now - a.lastAccessed))) - (b.hits / Math.max(1, (now - b.lastAccessed))))
      
      // Remove least valuable items (low hits, old access)
      let currentSize = totalSize
      const targetSize = this.MAX_MEMORY_MB * 1024 * 1024 * 0.8 // 80% of max
      
      for (const [key, item] of sortedByValue) {
        if (currentSize <= targetSize) break
        this.cache.delete(key)
        currentSize -= item.size
      }
    }
  }

  clear(): void {
    this.cache.clear()
  }

  getStats() {
    const entries = Array.from(this.cache.values())
    const totalSize = entries.reduce((sum, item) => sum + item.size, 0)
    const totalHits = entries.reduce((sum, item) => sum + item.hits, 0)
    
    return {
      entries: this.cache.size,
      totalSizeBytes: totalSize,
      totalHits,
      averageHits: entries.length > 0 ? totalHits / entries.length : 0,
      hitRate: totalHits > 0 ? (totalHits / (totalHits + entries.length)) : 0
    }
  }
}

const aiCache = new EnhancedAICache()

// Enhanced cache key generation with better collision resistance
function generateCacheKey(prefix: string, input: any): string {
  const normalizedInput = typeof input === 'object' 
    ? JSON.stringify(input, Object.keys(input).sort())
    : String(input)
  
  // Use a simple hash function for better distribution
  let hash = 0
  for (let i = 0; i < normalizedInput.length; i++) {
    const char = normalizedInput.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  
  return `${prefix}:${Math.abs(hash).toString(36)}:${normalizedInput.length}`
}

// Enhanced error handling with categorized error types
export class AIServiceError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode?: number,
    public readonly retryable = false,
    public readonly context?: Record<string, any>
  ) {
    super(message)
    this.name = 'AIServiceError'
  }

  static rateLimitError(retryAfter?: number) {
    return new AIServiceError(
      'Rate limit exceeded. Please try again later.',
      'RATE_LIMIT_EXCEEDED',
      429,
      true,
      { retryAfter }
    )
  }

  static serviceUnavailableError(details?: string) {
    return new AIServiceError(
      'AI service is currently unavailable. Please try again.',
      'SERVICE_UNAVAILABLE',
      503,
      true,
      { details }
    )
  }

  static invalidInputError(field: string, reason: string) {
    return new AIServiceError(
      `Invalid input: ${field} - ${reason}`,
      'INVALID_INPUT',
      400,
      false,
      { field, reason }
    )
  }

  static configurationError(message: string) {
    return new AIServiceError(
      `Configuration error: ${message}`,
      'CONFIGURATION_ERROR',
      500,
      false
    )
  }
}

// Performance monitoring
class PerformanceMonitor {
  private metrics: Array<{
    operation: string
    duration: number
    success: boolean
    timestamp: number
    cached: boolean
  }> = []

  record(operation: string, duration: number, success: boolean, cached: boolean) {
    this.metrics.push({
      operation,
      duration,
      success,
      timestamp: Date.now(),
      cached
    })

    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics.shift()
    }
  }

  getStats(operation?: string) {
    const filtered = operation 
      ? this.metrics.filter(m => m.operation === operation)
      : this.metrics

    if (filtered.length === 0) return null

    const durations = filtered.map(m => m.duration)
    const successRate = filtered.filter(m => m.success).length / filtered.length
    const cacheHitRate = filtered.filter(m => m.cached).length / filtered.length

    return {
      count: filtered.length,
      successRate,
      cacheHitRate,
      averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
      p95Duration: durations.sort((a, b) => a - b)[Math.floor(durations.length * 0.95)] || 0,
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations)
    }
  }
}

const performanceMonitor = new PerformanceMonitor()

// Enhanced AI service with comprehensive error handling and monitoring
export const ai = {
  async generateCareerRecommendations(
    input: CareerRecommendationInput
  ): Promise<CareerRecommendation[]> {
    const startTime = Date.now()
    const operation = 'generateCareerRecommendations'
    
    try {
      // Input validation with detailed error messages
      this.validateRecommendationInput(input)

      // Check cache with intelligent key generation
      const cacheKey = generateCacheKey('recommendations', {
        ...input,
        // Include timestamp bucket for cache invalidation (hourly)
        timeBucket: Math.floor(Date.now() / (60 * 60 * 1000))
      })
      
      const cached = aiCache.get<CareerRecommendation[]>(cacheKey)
      
      if (cached) {
        console.log('Serving cached recommendations')
        const duration = Date.now() - startTime
        performanceMonitor.record(operation, duration, true, true)
        return cached
      }

      // Enhanced API request with better error handling
      const result = await this.executeWithRetry(async () => {
        const authToken = this.getAuthToken()
        
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'X-Client-Version': '1.0.0',
          'X-Request-ID': this.generateRequestId(),
        }

        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`
        }

        const response = await fetch('/api/ai/generate-recommendations', {
          method: 'POST',
          headers,
          body: JSON.stringify(input),
          // Add request timeout
          signal: AbortSignal.timeout(30000) // 30 second timeout
        })

        return this.handleAPIResponse(response)
      }, 3)

      const recommendations = result.recommendations

      if (!Array.isArray(recommendations) || recommendations.length === 0) {
        throw AIServiceError.serviceUnavailableError('No recommendations generated')
      }

      // Enhanced validation and post-processing
      const validatedRecommendations = this.validateAndEnhanceRecommendations(recommendations, input)

      // Cache with dynamic TTL based on match quality
      const avgMatchScore = validatedRecommendations.reduce((sum, rec) => sum + rec.matchScore, 0) / validatedRecommendations.length
      const cacheTTL = avgMatchScore > 80 ? 15 * 60 * 1000 : 10 * 60 * 1000 // Higher quality = longer cache
      
      aiCache.set(cacheKey, validatedRecommendations, cacheTTL)

      const duration = Date.now() - startTime
      performanceMonitor.record(operation, duration, true, false)

      console.log(`Generated ${validatedRecommendations.length} recommendations in ${duration}ms`)
      return validatedRecommendations

    } catch (error) {
      const duration = Date.now() - startTime
      performanceMonitor.record(operation, duration, false, false)
      
      console.error('AI recommendation error:', error)
      
      if (error instanceof AIServiceError) {
        throw error
      }

      // Categorize unknown errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw AIServiceError.serviceUnavailableError('Network connectivity issue')
      }

      throw AIServiceError.serviceUnavailableError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      )
    }
  },

  async generateAssessmentQuestions(
    type: 'personality' | 'skills' | 'values' | 'interests'
  ): Promise<AssessmentQuestion[]> {
    const startTime = Date.now()
    const operation = 'generateAssessmentQuestions'

    try {
      // Validate assessment type
      const validTypes = ['personality', 'skills', 'values', 'interests'] as const
      if (!validTypes.includes(type)) {
        throw AIServiceError.invalidInputError('type', `Must be one of: ${validTypes.join(', ')}`)
      }

      // Check cache with longer TTL for assessments
      const cacheKey = generateCacheKey('assessment', { 
        type,
        version: '2.0' // Include version for cache invalidation
      })
      
      const cached = aiCache.get<AssessmentQuestion[]>(cacheKey)
      
      if (cached) {
        console.log(`Serving cached ${type} assessment questions`)
        const duration = Date.now() - startTime
        performanceMonitor.record(operation, duration, true, true)
        return cached
      }

      const result = await this.executeWithRetry(async () => {
        const response = await fetch('/api/ai/generate-assessment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Client-Version': '1.0.0',
            'X-Request-ID': this.generateRequestId(),
          },
          body: JSON.stringify({ type }),
          signal: AbortSignal.timeout(20000) // 20 second timeout for assessments
        })

        return this.handleAPIResponse(response)
      }, 2) // Fewer retries for assessments

      const questions = result.questions

      if (!Array.isArray(questions) || questions.length === 0) {
        throw AIServiceError.serviceUnavailableError('No questions generated')
      }

      // Enhanced question validation
      const validatedQuestions = this.validateAssessmentQuestions(questions, type)

      if (validatedQuestions.length < 5) {
        throw AIServiceError.serviceUnavailableError('Insufficient valid questions generated')
      }

      // Cache with longer TTL (assessments change less frequently)
      aiCache.set(cacheKey, validatedQuestions, 30 * 60 * 1000) // 30 minutes

      const duration = Date.now() - startTime
      performanceMonitor.record(operation, duration, true, false)

      console.log(`Generated ${validatedQuestions.length} ${type} questions in ${duration}ms`)
      return validatedQuestions

    } catch (error) {
      const duration = Date.now() - startTime
      performanceMonitor.record(operation, duration, false, false)
      
      console.error('Assessment generation error:', error)
      
      if (error instanceof AIServiceError) {
        throw error
      }

      throw AIServiceError.serviceUnavailableError(
        error instanceof Error ? error.message : 'Failed to generate assessment questions'
      )
    }
  },

  // Enhanced retry mechanism with exponential backoff and jitter
  async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    baseDelay = 1000
  ): Promise<T> {
    let lastError: Error

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await operation()
      } catch (error) {
        lastError = error as Error
        
        // Don't retry non-retryable errors
        if (error instanceof AIServiceError && !error.retryable) {
          throw error
        }

        // Don't retry on last attempt
        if (attempt === maxRetries - 1) {
          break
        }

        // Exponential backoff with jitter
        const delay = baseDelay * Math.pow(2, attempt)
        const jitter = Math.random() * 0.1 * delay // 10% jitter
        const waitTime = Math.min(delay + jitter, 10000) // Max 10 seconds
        
        console.log(`Retrying in ${Math.round(waitTime)}ms (attempt ${attempt + 1}/${maxRetries})`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }

    throw lastError!
  },

  // Enhanced API response handling
  async handleAPIResponse(response: Response): Promise<any> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      
      switch (response.status) {
        case 429:
          const retryAfter = parseInt(response.headers.get('Retry-After') || '60')
          throw AIServiceError.rateLimitError(retryAfter)
        
        case 503:
        case 502:
        case 504:
          throw AIServiceError.serviceUnavailableError(errorData.message || 'Service temporarily unavailable')
        
        case 400:
          throw AIServiceError.invalidInputError('request', errorData.message || 'Invalid request format')
        
        case 401:
        case 403:
          throw AIServiceError.configurationError('Authentication failed')
        
        default:
          throw AIServiceError.serviceUnavailableError(
            errorData.message || `API request failed with status ${response.status}`
          )
      }
    }

    const data = await response.json()
    
    if (!data || typeof data !== 'object') {
      throw AIServiceError.serviceUnavailableError('Invalid response format')
    }

    return data
  },

  // Input validation methods
  validateRecommendationInput(input: CareerRecommendationInput): void {
    if (!input.experienceLevel) {
      throw AIServiceError.invalidInputError('experienceLevel', 'Experience level is required')
    }

    if (!input.skills || !Array.isArray(input.skills) || input.skills.length === 0) {
      throw AIServiceError.invalidInputError('skills', 'At least one skill is required')
    }

    // Validate skills format
    const invalidSkills = input.skills.filter(skill => 
      typeof skill !== 'string' || skill.trim().length === 0
    )
    
    if (invalidSkills.length > 0) {
      throw AIServiceError.invalidInputError('skills', 'All skills must be non-empty strings')
    }

    // Validate experience level
    const validExperienceLevels = ['entry', 'mid', 'senior', 'executive']
    if (!validExperienceLevels.includes(input.experienceLevel)) {
      throw AIServiceError.invalidInputError(
        'experienceLevel', 
        `Must be one of: ${validExperienceLevels.join(', ')}`
      )
    }
  },

  validateAndEnhanceRecommendations(
    recommendations: any[], 
    input: CareerRecommendationInput
  ): CareerRecommendation[] {
    return recommendations
      .filter(rec => this.isValidRecommendation(rec))
      .map(rec => this.enhanceRecommendation(rec, input))
      .sort((a, b) => b.matchScore - a.matchScore) // Sort by match score
  },

  isValidRecommendation(rec: any): boolean {
    return (
      rec &&
      typeof rec.jobTitle === 'string' &&
      typeof rec.industry === 'string' &&
      Array.isArray(rec.skillsRequired) &&
      typeof rec.matchScore === 'number' &&
      rec.matchScore >= 0 &&
      rec.matchScore <= 100 &&
      rec.salaryRange &&
      typeof rec.salaryRange.min === 'number' &&
      typeof rec.salaryRange.max === 'number'
    )
  },

  enhanceRecommendation(rec: any, input: CareerRecommendationInput): CareerRecommendation {
    return {
      ...rec,
      // Ensure required fields have defaults
      companyType: rec.companyType || 'Various',
      skillsToDevelop: rec.skillsToDevelop || [],
      growthPotential: rec.growthPotential || 50,
      marketDemand: rec.marketDemand || 50,
      reasoning: rec.reasoning || 'Generated recommendation based on your profile',
      
      // Add enhanced fields
      remoteCompatible: this.assessRemoteCompatibility(rec.jobTitle, rec.industry),
      locationFlexibility: this.getLocationFlexibility(rec.industry),
      
      // Enhance learning path if present
      learningPath: rec.learningPath ? {
        ...rec.learningPath,
        difficulty: this.assessLearningDifficulty(rec.skillsToDevelop, input.skills)
      } : undefined
    }
  },

  validateAssessmentQuestions(questions: any[], type: string): AssessmentQuestion[] {
    return questions
      .filter(q => {
        if (!q.question || typeof q.question !== 'string') return false
        if (!Array.isArray(q.options) || q.options.length < 2) return false
        if (!q.category || typeof q.category !== 'string') return false
        
        // Validate options are all strings
        return q.options.every((opt: any) => typeof opt === 'string' && opt.trim().length > 0)
      })
      .map(q => ({
        question: q.question.trim(),
        options: q.options.map((opt: string) => opt.trim()),
        category: q.category.toLowerCase().replace(/\s+/g, '_'),
        weight: q.weight || 1
      }))
  },

  // Utility methods
  getAuthToken(): string | null {
    if (typeof window === 'undefined') return null
    
    try {
      // Try multiple storage keys for compatibility
      return localStorage.getItem('supabase.auth.token') ||
             localStorage.getItem('sb-auth-token') ||
             sessionStorage.getItem('auth-token')
    } catch {
      return null
    }
  },

  generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  },

  assessRemoteCompatibility(jobTitle: string, industry: string): boolean {
    const remoteeFriendlyTitles = [
      'developer', 'designer', 'writer', 'analyst', 'consultant', 'manager'
    ]
    const remoteFriendlyIndustries = [
      'technology', 'software', 'marketing', 'finance', 'consulting'
    ]
    
    const titleCheck = remoteeFriendlyTitles.some(title => 
      jobTitle.toLowerCase().includes(title)
    )
    const industryCheck = remoteFriendlyIndustries.some(ind => 
      industry.toLowerCase().includes(ind)
    )
    
    return titleCheck || industryCheck
  },

  getLocationFlexibility(industry: string): string[] {
    const flexibilityMap: Record<string, string[]> = {
      'technology': ['Remote', 'Hybrid', 'Major Cities'],
      'finance': ['Financial Hubs', 'Remote (Limited)', 'Hybrid'],
      'healthcare': ['Local/Regional', 'Limited Remote'],
      'education': ['Local/Regional', 'Remote (Growing)'],
      'consulting': ['Client Sites', 'Remote', 'Travel Required']
    }
    
    const industryKey = Object.keys(flexibilityMap).find(key => 
      industry.toLowerCase().includes(key)
    )
    
    return industryKey ? flexibilityMap[industryKey] : ['Various Locations']
  },

  assessLearningDifficulty(
    skillsToDevelop: string[], 
    currentSkills: string[]
  ): 'beginner' | 'intermediate' | 'advanced' {
    if (skillsToDevelop.length === 0) return 'beginner'
    if (skillsToDevelop.length <= 2 && currentSkills.length >= 5) return 'intermediate'
    if (skillsToDevelop.length >= 5 || currentSkills.length <= 2) return 'advanced'
    return 'intermediate'
  },

  // Health check and monitoring
  async healthCheck(): Promise<{ 
    status: 'healthy' | 'degraded' | 'unhealthy'
    details: any 
  }> {
    try {
      const startTime = Date.now()
      
      // Test with minimal input
      const testInput: CareerRecommendationInput = {
        experienceLevel: 'mid',
        skills: ['JavaScript', 'Communication']
      }

      await this.generateCareerRecommendations(testInput)
      
      const responseTime = Date.now() - startTime
      const cacheStats = aiCache.getStats()
      const perfStats = performanceMonitor.getStats()
      
      return {
        status: responseTime < 5000 ? 'healthy' : 'degraded',
        details: {
          responseTime,
          cacheStats,
          performanceStats: perfStats,
          timestamp: new Date().toISOString()
        }
      }
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          errorCode: error instanceof AIServiceError ? error.code : 'UNKNOWN',
          timestamp: new Date().toISOString()
        }
      }
    }
  },

  // Performance and monitoring methods
  getPerformanceStats(operation?: string) {
    return performanceMonitor.getStats(operation)
  },

  getCacheStats() {
    return aiCache.getStats()
  },

  clearCache(): void {
    aiCache.clear()
    console.log('AI service cache cleared')
  },

  // Debug and development utilities
  async debugRecommendations(input: CareerRecommendationInput) {
    console.group('🔍 AI Debug: Career Recommendations')
    console.log('Input:', input)
    
    try {
      const startTime = Date.now()
      const recommendations = await this.generateCareerRecommendations(input)
      const duration = Date.now() - startTime
      
      console.log(`✅ Generated ${recommendations.length} recommendations in ${duration}ms`)
      console.log('Top recommendation:', recommendations[0])
      console.log('Cache stats:', this.getCacheStats())
      console.log('Performance stats:', this.getPerformanceStats('generateCareerRecommendations'))
      
      return recommendations
    } catch (error) {
      console.error('❌ Error:', error)
      throw error
    } finally {
      console.groupEnd()
    }
  }
}