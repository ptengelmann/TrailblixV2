// src/pages/api/ai/generate-assessment.ts - Fixed Version
import type { NextApiRequest, NextApiResponse } from 'next'
import Anthropic from '@anthropic-ai/sdk'
import { rateLimit } from '@/utils/rate-limit'

const limiter = rateLimit({
  interval: 60 * 1000,
  uniqueTokenPerInterval: 500,
})

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

// FIXED: Match your database types exactly
type AssessmentType = 'personality' | 'skills' | 'values' | 'interests'

const QUESTION_TEMPLATES = {
  personality: {
    count: 15,
    categories: ['leadership', 'workstyle', 'teamwork', 'communication', 'decision_making'] as const,
    prompt: `Generate 15 personality assessment questions for career guidance. 
    Focus on work-related personality traits that impact career success.
    Each question should help identify:
    - Work style preferences (independent vs collaborative)
    - Leadership tendencies (leading vs following)  
    - Team dynamics (how they interact with others)
    - Communication styles (direct vs diplomatic)
    - Decision-making approaches (analytical vs intuitive)
    
    Return as JSON array with this exact structure:
    [{"question": "How do you prefer to approach new projects?", "options": ["Plan extensively before starting", "Start with basic plan and adapt", "Dive in and figure it out", "Collaborate with others first"], "category": "workstyle"}]`
  },
  
  skills: {
    count: 20,
    categories: ['technical', 'management', 'communication', 'analytical', 'creative'] as const,
    prompt: `Generate 20 comprehensive skills assessment questions covering:
    - Technical skills (relevant to modern workplace)
    - Management and leadership capabilities
    - Communication and interpersonal skills
    - Analytical and problem-solving abilities
    - Creative and innovative thinking
    
    Questions should allow self-assessment of proficiency levels.
    Return as JSON array with this exact structure:
    [{"question": "Rate your proficiency in project management and coordination", "options": ["Beginner - Learning basics", "Novice - Some experience", "Intermediate - Comfortable with most tasks", "Advanced - Can handle complex projects", "Expert - Can teach and mentor others"], "category": "management"}]`
  },
  
  values: {
    count: 12,
    categories: ['balance', 'growth', 'impact', 'security', 'autonomy'] as const,
    prompt: `Generate 12 work values assessment questions to identify what matters most in career decisions:
    - Work-life balance and flexibility
    - Professional growth and learning opportunities
    - Making meaningful impact or difference
    - Job security and financial stability
    - Autonomy and independence in work
    
    Return as JSON array with this exact structure:
    [{"question": "How important is having a flexible work schedule?", "options": ["Not Important", "Slightly Important", "Moderately Important", "Very Important", "Extremely Important"], "category": "balance"}]`
  },
  
  interests: {
    count: 18,
    categories: ['technology', 'business', 'creative', 'social', 'analytical', 'hands_on'] as const,
    prompt: `Generate 18 career interests questions covering diverse industries and work types:
    - Technology and innovation
    - Business and entrepreneurship  
    - Creative and artistic work
    - Social impact and helping others
    - Analytical and research-oriented work
    - Hands-on and practical applications
    
    Return as JSON array with this exact structure:
    [{"question": "How interested are you in working with cutting-edge technology?", "options": ["Not Interested", "Slightly Interested", "Moderately Interested", "Very Interested", "Extremely Interested"], "category": "technology"}]`
  }
} as const

interface QuestionTemplate {
  count: number
  categories: readonly string[]
  prompt: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Rate limiting
  try {
    await limiter.check(res, 10, 'CACHE_TOKEN_' + (req.headers['x-forwarded-for'] || req.connection.remoteAddress))
  } catch {
    return res.status(429).json({ 
      error: 'Rate limit exceeded',
      message: 'Please try again in a few minutes.',
      retryAfter: 60
    })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { type } = req.body

    // FIXED: Validate assessment type with proper typing
    if (!type || !Object.keys(QUESTION_TEMPLATES).includes(type)) {
      return res.status(400).json({ 
        error: 'Invalid assessment type',
        validTypes: Object.keys(QUESTION_TEMPLATES),
        received: type
      })
    }

    const assessmentType = type as AssessmentType
    const template = QUESTION_TEMPLATES[assessmentType]

    console.log(`Generating ${assessmentType} assessment with ${template.count} questions`)

    // Generate questions with retry logic
    const questions = await generateQuestionsWithRetry(template.prompt, assessmentType)

    // Validate generated questions
    const validatedQuestions = validateQuestions(questions, template)
    
    if (validatedQuestions.length < Math.floor(template.count * 0.7)) {
      throw new Error(`Insufficient valid questions generated. Expected ~${template.count}, got ${validatedQuestions.length}`)
    }

    // Set cache headers for better performance
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')

    console.log(`Successfully generated ${validatedQuestions.length} ${assessmentType} questions`)
    
    return res.status(200).json({ 
      questions: validatedQuestions,
      metadata: {
        type: assessmentType,
        count: validatedQuestions.length,
        categories: Array.from(template.categories),
        generated_at: new Date().toISOString(),
        version: '2.0'
      }
    })

  } catch (error) {
    console.error('Assessment generation error:', error)
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return res.status(500).json({
          error: 'Configuration error',
          message: 'AI service configuration issue. Please try again later.'
        })
      }
      
      if (error.message.includes('rate limit') || error.message.includes('429')) {
        return res.status(429).json({
          error: 'AI service rate limit',
          message: 'AI service is busy. Please try again in a few minutes.',
          retryAfter: 60
        })
      }
    }
    
    return res.status(500).json({
      error: 'Failed to generate assessment questions',
      message: 'Unable to generate questions at this time. Please try again.',
      timestamp: new Date().toISOString()
    })
  }
}

async function generateQuestionsWithRetry(
  prompt: string, 
  type: AssessmentType, 
  maxRetries = 3
): Promise<any[]> {
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Attempt ${attempt}/${maxRetries} for ${type} assessment`)

      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        temperature: 0.7,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })

      const content = response.content[0]
      if (content.type === 'text') {
        // Enhanced JSON extraction with multiple patterns
        const patterns = [
          /\[[\s\S]*?\](?=\s*$|$)/m,  // JSON at end
          /```json\s*(\[[\s\S]*?\])\s*```/m,  // Code block
          /(\[[\s\S]*?\])/m  // Any JSON array
        ]
        
        for (const pattern of patterns) {
          const match = content.text.match(pattern)
          if (match) {
            try {
              const jsonStr = match[1] || match[0]
              const questions = JSON.parse(jsonStr)
              if (Array.isArray(questions) && questions.length > 0) {
                return questions
              }
            } catch (parseError) {
              console.error('Pattern parse error:', parseError)
              continue
            }
          }
        }
        
        // Fallback: Try to extract questions manually
        const lines = content.text.split('\n').filter(line => 
          line.trim().includes('"question"') || 
          line.trim().includes('"options"') ||
          line.trim().includes('"category"')
        )
        
        if (lines.length > 10) {
          try {
            const jsonStr = '[' + lines.join('\n') + ']'
            const questions = JSON.parse(jsonStr)
            if (Array.isArray(questions)) {
              return questions
            }
          } catch (parseError) {
            console.error('Manual extraction failed:', parseError)
          }
        }
      }

      throw new Error(`Invalid AI response format for ${type} assessment`)

    } catch (error) {
      lastError = error as Error
      
      // Handle Anthropic specific errors
      if (error && typeof error === 'object' && 'status' in error) {
        const anthropicError = error as any
        
        if (anthropicError.status >= 400 && anthropicError.status < 500 && anthropicError.status !== 429) {
          throw error
        }
        
        if (anthropicError.status === 529 || anthropicError.status === 429) {
          const waitTime = Math.min(2000 * attempt, 10000)
          console.log(`AI service busy, waiting ${waitTime}ms before retry...`)
          await new Promise(resolve => setTimeout(resolve, waitTime))
          continue
        }
      }
      
      if (attempt < maxRetries) {
        const waitTime = 1000 * attempt
        console.log(`Error occurred, waiting ${waitTime}ms before retry...`)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }
  }

  throw lastError || new Error(`Failed to generate ${type} assessment after ${maxRetries} attempts`)
}

function validateQuestions(questions: any[], template: QuestionTemplate): any[] {
  if (!Array.isArray(questions)) {
    console.error('Questions is not an array:', typeof questions)
    return []
  }

  const validQuestions = questions.filter((q, index) => {
    if (!q || typeof q !== 'object') {
      console.warn(`Question ${index} is not a valid object`)
      return false
    }
    
    if (!q.question || typeof q.question !== 'string' || q.question.trim().length < 10) {
      console.warn(`Question ${index} missing or invalid question text`)
      return false
    }
    
    if (!Array.isArray(q.options) || q.options.length < 2) {
      console.warn(`Question ${index} missing or insufficient options`)
      return false
    }
    
    if (!q.category || typeof q.category !== 'string') {
      console.warn(`Question ${index} missing or invalid category`)
      return false
    }

    // Validate and clean options
    const validOptions = q.options.filter((opt: any) => 
      typeof opt === 'string' && opt.trim().length > 0
    )
    
    if (validOptions.length < 2) {
      console.warn(`Question ${index} has insufficient valid options`)
      return false
    }

    // Clean and normalize the question
    q.question = q.question.trim()
    q.options = validOptions.map((opt: string) => opt.trim())
    q.category = q.category.toLowerCase().replace(/\s+/g, '_')

    // Ensure category is valid (but don't reject if not)
    if (!template.categories.includes(q.category as any)) {
      console.warn(`Question ${index} has non-standard category: ${q.category}`)
      // Map to closest category or use first category
      const categoryMap: Record<string, string> = {
        'leadership': 'leadership',
        'work_style': 'workstyle',
        'teamwork': 'teamwork',
        'communication': 'communication',
        'decision_making': 'decision_making',
        'technical': 'technical',
        'management': 'management',
        'analytical': 'analytical',
        'creative': 'creative',
        'balance': 'balance',
        'growth': 'growth',
        'impact': 'impact',
        'security': 'security',
        'autonomy': 'autonomy',
        'technology': 'technology',
        'business': 'business',
        'social': 'social',
        'hands_on': 'hands_on'
      }
      
      q.category = categoryMap[q.category] || template.categories[0]
    }

    return true
  })

  console.log(`Validated ${validQuestions.length}/${questions.length} questions`)
  
  // Ensure we have questions from different categories
  const categoryCount = new Set(validQuestions.map(q => q.category)).size
  console.log(`Questions span ${categoryCount} categories`)
  
  return validQuestions
}