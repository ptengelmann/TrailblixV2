// src/pages/api/learning-paths/generate.ts - Fixed Learning Paths API
import type { NextApiRequest, NextApiResponse } from 'next'
import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '@/lib/supabase'
import { rateLimit } from '@/utils/rate-limit'

const limiter = rateLimit({
  interval: 60 * 1000,
  uniqueTokenPerInterval: 500,
})

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

interface LearningPathInput {
  targetRole?: string
  currentSkills: string[]
  skillsToLearn: string[]
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  careerIntent: string
  timeCommitment?: string // e.g., "2 hours per week"
  budget?: string // e.g., "under $500"
  preferredLearningStyle?: 'visual' | 'hands-on' | 'reading' | 'mixed'
}

interface CareerRecommendation {
  skills_to_develop: string[]
  job_title: string
}

interface UserProfile {
  skills: string[]
  career_intent: string
  experience_level: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    await limiter.check(res, 5, 'CACHE_TOKEN_' + (req.headers['x-forwarded-for'] || req.connection.remoteAddress))
  } catch {
    return res.status(429).json({ 
      error: 'Rate limit exceeded',
      message: 'Please try again in a minute.',
      retryAfter: 60
    })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Get user context
    const authHeader = req.headers.authorization
    let userId: string | null = null
    
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const token = authHeader.substring(7)
        const { data: { user } } = await supabase.auth.getUser(token)
        userId = user?.id || null
      } catch (err) {
        console.warn('Failed to get user from token:', err)
      }
    }

    const input: LearningPathInput = await enrichLearningPathInput(req.body, userId)
    
    const validationErrors = validateLearningPathInput(input)
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      })
    }

    // Generate learning path
    const learningPath = await generateLearningPath(input)
    
    // Generate detailed steps
    const learningSteps = await generateLearningSteps(learningPath, input)

    // Save to database if user is authenticated
    if (userId) {
      const savedPath = await saveLearningPathToDatabase(userId, learningPath, learningSteps)
      learningPath.id = savedPath.id
    }

    res.setHeader('Cache-Control', 'private, max-age=600') // 10 minutes

    return res.status(200).json({
      learningPath,
      steps: learningSteps,
      metadata: {
        totalSteps: learningSteps.length,
        estimatedDuration: learningPath.estimated_duration,
        difficultyLevel: learningPath.difficulty_level,
        generatedAt: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Learning path generation error:', error)
    
    return res.status(500).json({
      error: 'Failed to generate learning path',
      message: 'Unable to create personalized learning path at this time.',
      timestamp: new Date().toISOString()
    })
  }
}

async function enrichLearningPathInput(
  rawInput: any, 
  userId: string | null
): Promise<LearningPathInput> {
  let input: LearningPathInput = { ...rawInput }

  if (userId) {
    try {
      // Get user profile for context
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (profile) {
        const typedProfile = profile as UserProfile
        input.currentSkills = input.currentSkills?.length > 0 ? input.currentSkills : (typedProfile.skills || [])
        input.careerIntent = input.careerIntent || typedProfile.career_intent || 'skill_mastery'
        
        // Map experience level
        const expMapping: Record<string, 'beginner' | 'intermediate' | 'advanced' | 'expert'> = {
          'entry': 'beginner',
          'mid': 'intermediate', 
          'senior': 'advanced',
          'executive': 'expert'
        }
        input.experienceLevel = input.experienceLevel || expMapping[typedProfile.experience_level] || 'intermediate'
      }

      // Get recent career recommendations for context
      const { data: recommendations } = await supabase
        .from('career_recommendations')
        .select('skills_to_develop, job_title')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(3)

      if (recommendations && recommendations.length > 0) {
        const typedRecommendations = recommendations as CareerRecommendation[]
        
        // Aggregate skills to develop from recommendations
        const skillsToDevelop = typedRecommendations.flatMap((rec: CareerRecommendation) => rec.skills_to_develop || [])
        const uniqueSkillsSet = new Set(skillsToDevelop)
        const uniqueSkills = Array.from(uniqueSkillsSet)
        
        if (uniqueSkills.length > 0 && (!input.skillsToLearn || input.skillsToLearn.length === 0)) {
          input.skillsToLearn = uniqueSkills.slice(0, 5)
        }
        
        if (!input.targetRole && typedRecommendations[0].job_title) {
          input.targetRole = typedRecommendations[0].job_title
        }
      }

    } catch (error) {
      console.error('Error enriching learning path input:', error)
    }
  }

  return input
}

function validateLearningPathInput(input: LearningPathInput): string[] {
  const errors: string[] = []
  
  if (!input.skillsToLearn || input.skillsToLearn.length === 0) {
    errors.push('At least one skill to learn is required')
  }
  
  if (!input.experienceLevel) {
    errors.push('Experience level is required')
  }
  
  const validLevels = ['beginner', 'intermediate', 'advanced', 'expert'] as const
  if (input.experienceLevel && !validLevels.includes(input.experienceLevel)) {
    errors.push(`Experience level must be one of: ${validLevels.join(', ')}`)
  }
  
  return errors
}

async function generateLearningPath(input: LearningPathInput): Promise<any> {
  const prompt = `You are an expert learning path designer. Create a comprehensive learning path based on these requirements:

## Learning Objectives:
- Target Skills: ${input.skillsToLearn.join(', ')}
- Current Skills: ${input.currentSkills.join(', ')}
- Experience Level: ${input.experienceLevel}
- Target Role: ${input.targetRole || 'Not specified'}
- Career Intent: ${input.careerIntent}
- Time Commitment: ${input.timeCommitment || 'Flexible'}
- Budget: ${input.budget || 'Flexible'}

Create a learning path with the following structure:
{
  "title": "Descriptive title for the learning path",
  "description": "Brief overview of what learner will achieve",
  "target_skills": ["skill1", "skill2", "skill3"],
  "estimated_duration": "Realistic timeframe (e.g., '3-4 months')",
  "difficulty_level": "beginner/intermediate/advanced/expert",
  "prerequisite_skills": ["prerequisite1", "prerequisite2"],
  "target_roles": ["role1", "role2"],
  "milestones": [
    {
      "title": "Milestone 1",
      "description": "What you'll achieve",
      "skills": ["skill1", "skill2"],
      "duration": "2-3 weeks"
    }
  ],
  "tags": ["tag1", "tag2", "tag3"],
  "learning_objectives": ["objective1", "objective2", "objective3"]
}

Make it practical, achievable, and aligned with their career goals.`

  const response = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 3000,
    temperature: 0.7,
    messages: [{ role: 'user', content: prompt }]
  })

  const content = response.content[0]
  if (content.type === 'text') {
    const jsonMatch = content.text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try {
        const learningPath = JSON.parse(jsonMatch[0])
        return {
          ...learningPath,
          career_intent: input.careerIntent,
          completion_rate: 0,
          is_active: true,
          is_favorite: false,
          total_points: 0,
          certificates_earned: []
        }
      } catch (parseError) {
        throw new Error('Failed to parse learning path response')
      }
    }
  }
  
  throw new Error('Invalid AI response for learning path')
}

async function generateLearningSteps(
  learningPath: any, 
  input: LearningPathInput
): Promise<any[]> {
  const prompt = `Create 8-12 detailed learning steps for this learning path:

## Learning Path: ${learningPath.title}
- Skills to Learn: ${learningPath.target_skills.join(', ')}  
- Duration: ${learningPath.estimated_duration}
- Level: ${learningPath.difficulty_level}

Create steps as a JSON array with this structure:
[
  {
    "title": "Step title",
    "description": "Detailed description of what to do",
    "step_type": "course/certification/project/reading/practice/networking",
    "duration": "Estimated time (e.g., '1-2 weeks')",
    "difficulty": "beginner/intermediate/advanced/expert",
    "skills": ["skill1", "skill2"],
    "resources": {
      "courses": ["Course name 1", "Course name 2"],
      "books": ["Book title 1"],
      "websites": ["Website name"],
      "tools": ["Tool name 1"]
    },
    "prerequisites": ["prerequisite1"],
    "points_value": 50,
    "external_url": "https://example.com (if applicable)",
    "cost": 0,
    "provider": "Provider name (e.g., Coursera, YouTube)",
    "article_urls": ["https://article1.com", "https://article2.com"]
  }
]

Focus on practical, actionable steps with real resources where possible.`

  const response = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 4000,
    temperature: 0.7,
    messages: [{ role: 'user', content: prompt }]
  })

  const content = response.content[0]
  if (content.type === 'text') {
    const jsonMatch = content.text.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      try {
        const steps = JSON.parse(jsonMatch[0])
        return steps.map((step: any, index: number) => ({
          ...step,
          step_order: index + 1,
          is_completed: false,
          completion_date: null,
          user_rating: null,
          user_notes: null
        }))
      } catch (parseError) {
        throw new Error('Failed to parse learning steps response')
      }
    }
  }
  
  throw new Error('Invalid AI response for learning steps')
}

async function saveLearningPathToDatabase(
  userId: string,
  learningPath: any,
  steps: any[]
): Promise<any> {
  try {
    // Save learning path
    const { data: savedPath, error: pathError } = await supabase
      .from('learning_paths')
      .insert([{
        user_id: userId,
        title: learningPath.title,
        description: learningPath.description,
        career_intent: learningPath.career_intent,
        target_skills: learningPath.target_skills || [],
        estimated_duration: learningPath.estimated_duration,
        difficulty_level: learningPath.difficulty_level,
        prerequisite_skills: learningPath.prerequisite_skills || [],
        target_roles: learningPath.target_roles || [],
        completion_rate: 0,
        is_active: true,
        is_favorite: false,
        tags: learningPath.tags || [],
        total_points: 0,
        milestones: learningPath.milestones || [],
        certificates_earned: []
      }])
      .select()
      .single()

    if (pathError) throw pathError

    // Save learning steps
    if (savedPath && steps.length > 0) {
      const stepsToSave = steps.map(step => ({
        learning_path_id: savedPath.id,
        title: step.title,
        description: step.description,
        step_order: step.step_order,
        step_type: step.step_type,
        duration: step.duration,
        difficulty: step.difficulty,
        skills: step.skills || [],
        resources: step.resources || {},
        prerequisites: step.prerequisites || [],
        points_value: step.points_value || 50,
        external_url: step.external_url,
        cost: step.cost || 0,
        provider: step.provider,
        video_url: step.video_url,
        article_urls: step.article_urls || [],
        is_completed: false
      }))

      const { error: stepsError } = await supabase
        .from('learning_steps')
        .insert(stepsToSave)

      if (stepsError) {
        console.error('Error saving learning steps:', stepsError)
      }
    }

    console.log(`Saved learning path "${learningPath.title}" with ${steps.length} steps for user ${userId}`)
    return savedPath

  } catch (error) {
    console.error('Database save error:', error)
    throw error
  }
}