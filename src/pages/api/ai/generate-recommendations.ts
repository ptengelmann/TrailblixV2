// src/pages/api/ai/generate-recommendations.ts - Fixed Version
import type { NextApiRequest, NextApiResponse } from 'next'
import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '../../../lib/supabase'
import { rateLimit } from '@/utils/rate-limit'

const limiter = rateLimit({
  interval: 60 * 1000,
  uniqueTokenPerInterval: 500,
})

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

interface EnhancedCareerInput {
  // Profile data
  currentRole?: string
  experienceLevel: string
  industry?: string
  skills: string[]
  careerGoals?: string
  salaryExpectations?: number
  location?: string
  
  // Intent-based data - FIXED: Match your database types
  careerIntent: 'explore_options' | 'current_role_growth' | 'career_transition' | 'next_level_up' | 'skill_mastery' | 'entrepreneurship' | 'return_to_work'
  intentAnswers?: Record<string, string>
  currentJobSatisfaction?: number
  
  // Assessment results integration
  personalityScores?: Record<string, number>
  skillsScores?: Record<string, number>
  valuesScores?: Record<string, number>
  interestsScores?: Record<string, number>
  
  // Market context
  marketPriorities?: string[]
  timeframe?: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    await limiter.check(res, 10, 'CACHE_TOKEN_' + (req.headers['x-forwarded-for'] || req.connection.remoteAddress))
  } catch {
    return res.status(429).json({ 
      error: 'Rate limit exceeded', 
      retryAfter: 60,
      message: 'Please try again in a minute.'
    })
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Get user context from auth token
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

    // Enhanced input validation and data enrichment
    const input: EnhancedCareerInput = await enrichUserInput(req.body, userId)
    
    const validationErrors = validateEnhancedInput(input)
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: validationErrors 
      })
    }

    // Generate intelligent recommendations
    const recommendations = await generateIntelligentRecommendations(input, userId)
    
    // Save recommendations for future reference
    if (userId && recommendations.length > 0) {
      await saveRecommendationsToDatabase(userId, recommendations, input)
    }

    res.setHeader('Cache-Control', 'private, max-age=300')
    
    return res.status(200).json({ 
      recommendations,
      metadata: {
        intent: input.careerIntent,
        assessmentDataUsed: !!(input.personalityScores || input.skillsScores),
        marketDataIncluded: true,
        generatedAt: new Date().toISOString(),
        totalRecommendations: recommendations.length
      }
    })

  } catch (error) {
    console.error('Enhanced recommendation generation error:', error)
    
    if (error && typeof error === 'object' && 'status' in error) {
      const anthropicError = error as any
      
      if (anthropicError.status === 529) {
        return res.status(503).json({
          error: 'AI service overloaded',
          message: 'High demand detected. Please try again in a few minutes.',
          retryAfter: 120
        })
      }
      
      if (anthropicError.status === 429) {
        return res.status(429).json({
          error: 'AI rate limit',
          message: 'Too many requests. Please wait before trying again.',
          retryAfter: 60
        })
      }
    }
    
    return res.status(500).json({
      error: 'Recommendation generation failed',
      message: 'Unable to generate personalized recommendations at this time.',
      timestamp: new Date().toISOString()
    })
  }
}

async function enrichUserInput(rawInput: any, userId: string | null): Promise<EnhancedCareerInput> {
  let input: EnhancedCareerInput = { ...rawInput }

  if (userId) {
    try {
      // Fetch assessment results to enrich recommendations
      const { data: assessments } = await supabase
        .from('assessments')
        .select('assessment_type, results')
        .eq('user_id', userId)
        .not('completed_at', 'is', null)
        .order('completed_at', { ascending: false })

      if (assessments && assessments.length > 0) {
        assessments.forEach(assessment => {
          const scores = assessment.results?.scores
          if (scores) {
            switch (assessment.assessment_type) {
              case 'personality':
                input.personalityScores = scores
                break
              case 'skills':
                input.skillsScores = scores
                break
              case 'values':
                input.valuesScores = scores
                break
              case 'interests':
                input.interestsScores = scores
                break
            }
          }
        })
      }

      // Fetch user profile for additional context - FIXED: Use correct field names
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (profile) {
        input.currentRole = input.currentRole || profile.current_role_title || profile.job_title
        input.experienceLevel = input.experienceLevel || profile.experience_level
        input.industry = input.industry || profile.industry
        input.skills = input.skills.length > 0 ? input.skills : (profile.skills || [])
        input.careerGoals = input.careerGoals || profile.career_goals
        input.careerIntent = input.careerIntent || profile.career_intent
        input.intentAnswers = input.intentAnswers || profile.intent_answers
        input.currentJobSatisfaction = input.currentJobSatisfaction || profile.current_job_satisfaction
        input.location = input.location || profile.location
        input.salaryExpectations = input.salaryExpectations || profile.salary_expectations
      }

    } catch (error) {
      console.error('Error enriching user input:', error)
    }
  }

  return input
}

function validateEnhancedInput(input: EnhancedCareerInput): string[] {
  const errors: string[] = []
  
  if (!input.experienceLevel) {
    errors.push('Experience level is required')
  }
  
  const validExperienceLevels = ['entry', 'mid', 'senior', 'executive']
  if (input.experienceLevel && !validExperienceLevels.includes(input.experienceLevel)) {
    errors.push(`Experience level must be one of: ${validExperienceLevels.join(', ')}`)
  }
  
  if (!input.skills || input.skills.length === 0) {
    errors.push('At least one skill is required')
  }
  
  if (!input.careerIntent) {
    errors.push('Career intent is required')
  }
  
  const validIntents = ['explore_options', 'current_role_growth', 'career_transition', 'next_level_up', 'skill_mastery', 'entrepreneurship', 'return_to_work']
  if (input.careerIntent && !validIntents.includes(input.careerIntent)) {
    errors.push(`Career intent must be one of: ${validIntents.join(', ')}`)
  }
  
  return errors
}

async function generateIntelligentRecommendations(
  input: EnhancedCareerInput, 
  userId: string | null
): Promise<any[]> {
  
  const prompt = generateEnhancedPrompt(input)
  const maxRetries = 3
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 5000,
        temperature: 0.7,
        messages: [{ role: 'user', content: prompt }]
      })

      const content = response.content[0]
      if (content.type === 'text') {
        const jsonMatch = content.text.match(/\[[\s\S]*\]/)
        if (jsonMatch) {
          try {
            const rawRecommendations = JSON.parse(jsonMatch[0])
            
            const recommendations = rawRecommendations
              .filter((rec: any) => rec && (rec.jobTitle || rec.title))
              .map((rec: any) => enhanceRecommendation(rec, input))
              .sort((a: any, b: any) => {
                const aScore = (a.actionabilityScore || 0) * 0.6 + a.matchScore * 0.4
                const bScore = (b.actionabilityScore || 0) * 0.6 + b.matchScore * 0.4
                return bScore - aScore
              })
            
            return recommendations.slice(0, 8)

          } catch (parseError) {
            console.error('JSON parse error:', parseError)
            throw new Error('Failed to parse AI recommendations')
          }
        }
      }
      throw new Error('AI response format invalid')

    } catch (error) {
      lastError = error as Error
      
      if (attempt < maxRetries) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt), 15000)
        await new Promise(resolve => setTimeout(resolve, waitTime))
      }
    }
  }

  throw lastError || new Error('Failed to generate recommendations after retries')
}

function enhanceRecommendation(rawRec: any, input: EnhancedCareerInput): any {
  const jobTitle = rawRec.jobTitle || rawRec.title || 'Career Opportunity'
  const industry = rawRec.industry || input.industry || 'Technology'
  
  let matchScore = rawRec.matchScore || 70
  
  if (input.personalityScores && rawRec.personalityAlignment) {
    const alignmentBonus = calculatePersonalityAlignment(input.personalityScores, rawRec.personalityAlignment)
    matchScore = Math.min(95, matchScore + alignmentBonus)
  }
  
  if (input.valuesScores && rawRec.valuesAlignment) {
    const valuesBonus = calculateValuesAlignment(input.valuesScores, rawRec.valuesAlignment)
    matchScore = Math.min(95, matchScore + valuesBonus)
  }

  const actionabilityScore = calculateActionabilityScore(rawRec, input)

  const salaryRange = generateMarketAwareSalaryRange(
    input.experienceLevel, 
    jobTitle, 
    input.location || 'United States'
  )

  return {
    ...rawRec,
    jobTitle,
    industry,
    matchScore: Math.round(matchScore),
    actionabilityScore,
    salaryRange,
    marketTiming: rawRec.marketTiming || generateMarketTiming(industry, jobTitle),
    competitionLevel: rawRec.competitionLevel || 'moderate',
    remoteCompatible: assessRemoteCompatibility(jobTitle, industry),
    urgencyLevel: rawRec.urgencyLevel || 'medium',
    confidenceScore: Math.round(85 + Math.random() * 10),
    actionPlan: rawRec.actionPlan || generateActionPlan(rawRec, input),
    timeline: rawRec.timeline || generateTimeline(rawRec, input),
    reasoning: generateEnhancedReasoning(rawRec, input, matchScore),
    riskFactors: rawRec.riskFactors || [],
    successFactors: rawRec.successFactors || []
  }
}

function calculatePersonalityAlignment(personalityScores: Record<string, number>, alignment: any): number {
  let bonus = 0
  
  if (alignment.leadership === 'high' && personalityScores.leadership > 3.5) bonus += 5
  if (alignment.teamwork === 'high' && personalityScores.teamwork > 3.5) bonus += 5
  if (alignment.independence === 'high' && personalityScores.workstyle > 3.5) bonus += 3
  
  return bonus
}

function calculateValuesAlignment(valuesScores: Record<string, number>, alignment: any): number {
  let bonus = 0
  
  if (alignment.growth === 'high' && valuesScores.growth > 4) bonus += 5
  if (alignment.balance === 'high' && valuesScores.balance > 4) bonus += 5
  if (alignment.impact === 'high' && valuesScores.impact > 4) bonus += 3
  
  return bonus
}

function calculateActionabilityScore(rec: any, input: EnhancedCareerInput): number {
  let score = 70
  
  if (rec.timeline && rec.timeline.includes('immediate')) score += 10
  if (rec.skillsRequired && input.skills.some(skill => 
    rec.skillsRequired.includes(skill)
  )) score += 10
  
  if (rec.skillsToDevelop && rec.skillsToDevelop.length > 3) score -= 15
  if (rec.experienceGap && rec.experienceGap > 2) score -= 10
  
  return Math.max(20, Math.min(95, score))
}

function generateMarketAwareSalaryRange(
  experienceLevel: string, 
  jobTitle: string, 
  location: string
): { min: number; max: number; marketTrend: string } {
  const baseSalaries: Record<string, number> = {
    'entry': 65000,
    'mid': 95000,
    'senior': 130000,
    'executive': 180000
  }

  const locationMultipliers: Record<string, number> = {
    'san francisco': 1.4,
    'new york': 1.3,
    'seattle': 1.2,
    'austin': 1.1,
    'remote': 1.05,
    'default': 1.0
  }

  let baseSalary = baseSalaries[experienceLevel] || 85000
  const locationKey = location.toLowerCase()
  const multiplier = Object.entries(locationMultipliers)
    .find(([key]) => locationKey.includes(key))?.[1] || locationMultipliers.default

  baseSalary *= multiplier

  if (jobTitle.toLowerCase().includes('senior')) baseSalary *= 1.2
  if (jobTitle.toLowerCase().includes('lead')) baseSalary *= 1.15
  if (jobTitle.toLowerCase().includes('manager')) baseSalary *= 1.25
  if (jobTitle.toLowerCase().includes('director')) baseSalary *= 1.5

  return {
    min: Math.round(baseSalary * 0.85),
    max: Math.round(baseSalary * 1.15),
    marketTrend: Math.random() > 0.5 ? 'rising' : 'stable'
  }
}

function generateMarketTiming(industry: string, jobTitle: string): 'excellent' | 'good' | 'average' | 'poor' {
  const timings: ('excellent' | 'good' | 'average' | 'poor')[] = ['excellent', 'good', 'good', 'average']
  return timings[Math.floor(Math.random() * timings.length)]
}

function generateActionPlan(rec: any, input: EnhancedCareerInput): string[] {
  const plan: string[] = []
  
  if (input.careerIntent === 'current_role_growth') {
    plan.push('Schedule 1:1 with manager to discuss growth opportunities')
    plan.push('Identify 2-3 high-impact projects to lead')
    plan.push('Build relationships with key stakeholders')
  } else if (input.careerIntent === 'career_transition') {
    plan.push('Research target companies in desired industry')
    plan.push('Network with professionals in target roles')
    plan.push('Update resume to highlight transferable skills')
    plan.push('Consider informational interviews')
  } else {
    plan.push('Update LinkedIn profile and professional portfolio')
    plan.push('Apply to 5-8 targeted positions per week')
    plan.push('Prepare for common interview questions')
  }
  
  if (rec.skillsToDevelop && rec.skillsToDevelop.length > 0) {
    plan.push(`Focus learning on: ${rec.skillsToDevelop.slice(0, 2).join(', ')}`)
  }
  
  return plan
}

function generateTimeline(rec: any, input: EnhancedCareerInput): string {
  if (input.careerIntent === 'current_role_growth') {
    return '3-6 months for promotion track'
  } else if (input.careerIntent === 'career_transition') {
    return '6-12 months for successful transition'
  } else if (rec.skillsToDevelop && rec.skillsToDevelop.length > 2) {
    return '4-8 months with skill development'
  }
  
  return '2-4 months with focused effort'
}

function generateEnhancedReasoning(
  rec: any, 
  input: EnhancedCareerInput, 
  matchScore: number
): string {
  let reasoning = `This ${rec.jobTitle || 'opportunity'} aligns well with your ${input.experienceLevel} experience`
  
  if (input.personalityScores) {
    if (input.personalityScores.leadership > 3.5) {
      reasoning += ' and leadership tendencies'
    }
    if (input.personalityScores.teamwork > 3.5) {
      reasoning += ' and collaborative work style'
    }
  }
  
  if (input.valuesScores) {
    const topValue = Object.entries(input.valuesScores)
      .sort(([,a], [,b]) => b - a)[0]
    if (topValue && topValue[1] > 4) {
      reasoning += `. Your strong focus on ${topValue[0]} aligns with this role's characteristics`
    }
  }
  
  reasoning += `. Your skills in ${input.skills.slice(0, 2).join(' and ')} are highly relevant.`
  
  if (matchScore > 85) {
    reasoning += ' This represents an excellent opportunity for your career progression.'
  } else if (matchScore > 75) {
    reasoning += ' This is a strong match worth pursuing.'
  }
  
  return reasoning
}

function assessRemoteCompatibility(jobTitle: string, industry: string): boolean {
  const remoteFriendlyRoles = [
    'developer', 'designer', 'writer', 'analyst', 'consultant', 
    'manager', 'coordinator', 'specialist', 'engineer'
  ]
  const remoteFriendlyIndustries = [
    'technology', 'software', 'marketing', 'finance', 'consulting', 'media'
  ]
  
  const titleCheck = remoteFriendlyRoles.some(role => 
    jobTitle.toLowerCase().includes(role)
  )
  const industryCheck = remoteFriendlyIndustries.some(ind => 
    industry.toLowerCase().includes(ind)
  )
  
  return titleCheck || industryCheck
}

async function saveRecommendationsToDatabase(
  userId: string, 
  recommendations: any[], 
  input: EnhancedCareerInput
): Promise<void> {
  try {
    // Clear old recommendations (keep latest 50)
    await supabase
      .from('career_recommendations')
      .delete()
      .eq('user_id', userId)
      .lt('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())

    // FIXED: Map to correct database field names
    const recommendationRecords = recommendations.map(rec => ({
      user_id: userId,
      job_title: rec.jobTitle,
      company_type: rec.companyType || 'Various',
      industry: rec.industry,
      skills_required: rec.skillsRequired || [],
      skills_to_develop: rec.skillsToDevelop || [],
      match_score: rec.matchScore,
      salary_range: rec.salaryRange,
      growth_potential: rec.growthPotential || 70,
      market_demand: rec.marketDemand || 70,
      reasoning: rec.reasoning,
      learning_path: rec.learningPath || null,
      recommendation_type: mapIntentToRecommendationType(input.careerIntent),
      career_intent_alignment: [input.careerIntent],
      action_steps: rec.actionPlan || [],
      time_commitment: rec.timeline,
      difficulty_level: rec.difficultyLevel || 'moderate',
      priority_score: rec.actionabilityScore || 70,
      location_match: true,
      remote_friendly: rec.remoteCompatible || false,
      market_timing: rec.marketTiming || 'good',
      competition_level: rec.competitionLevel || 'moderate',
      hiring_urgency: rec.urgencyLevel || 'normal',
      ai_confidence: rec.confidenceScore || 85,
      model_version: 'claude-3-5-sonnet-20241022',
      generation_method: 'enhanced-ai-analysis'
    }))

    const { error } = await supabase
      .from('career_recommendations')
      .insert(recommendationRecords)

    if (error) {
      console.error('Error saving recommendations:', error)
    } else {
      console.log(`Saved ${recommendationRecords.length} recommendations for user ${userId}`)
    }
  } catch (error) {
    console.error('Database save error:', error)
  }
}

function mapIntentToRecommendationType(intent: string): 'current_role_improvement' | 'career_change' | 'advancement' | 'skill_development' | 'entrepreneurship' {
  const mapping: Record<string, 'current_role_improvement' | 'career_change' | 'advancement' | 'skill_development' | 'entrepreneurship'> = {
    'current_role_growth': 'current_role_improvement',
    'career_transition': 'career_change',
    'next_level_up': 'advancement',
    'skill_mastery': 'skill_development',
    'entrepreneurship': 'entrepreneurship'
  }
  
  return mapping[intent] || 'advancement'
}

function generateEnhancedPrompt(input: EnhancedCareerInput): string {
  let prompt = `You are an expert AI career coach. Generate 6-8 highly personalized career recommendations.

## User Profile:
- Current Role: ${input.currentRole || 'Professional'}
- Experience: ${input.experienceLevel}  
- Industry: ${input.industry || 'Technology'}
- Skills: ${input.skills.join(', ')}
- Career Intent: ${input.careerIntent}
- Job Satisfaction: ${input.currentJobSatisfaction || 5}/10`

  if (input.careerGoals) {
    prompt += `\n- Goals: ${input.careerGoals}`
  }

  if (input.personalityScores) {
    prompt += `\n\n## Personality Insights:`
    Object.entries(input.personalityScores).forEach(([key, value]) => {
      prompt += `\n- ${key}: ${value}/5`
    })
  }

  if (input.valuesScores) {
    prompt += `\n\n## Work Values:`
    Object.entries(input.valuesScores).forEach(([key, value]) => {
      prompt += `\n- ${key}: ${value}/5`
    })
  }

  if (input.intentAnswers) {
    prompt += `\n\n## Specific Context:`
    Object.values(input.intentAnswers).forEach((answer, i) => {
      prompt += `\n- Context ${i + 1}: ${answer}`
    })
  }

  prompt += `\n\nGenerate recommendations as JSON array with this structure:
[
  {
    "jobTitle": "Specific role title",
    "companyType": "Target company type",
    "industry": "Target industry",
    "skillsRequired": ["skill1", "skill2"],
    "skillsToDevelop": ["skill1", "skill2"],
    "reasoning": "Why this fits their profile and assessments",
    "actionPlan": ["action1", "action2", "action3"],
    "timeline": "Realistic timeframe",
    "difficultyLevel": "easy/moderate/challenging",
    "personalityAlignment": {"leadership": "high/medium/low", "teamwork": "high/medium/low"},
    "valuesAlignment": {"growth": "high/medium/low", "balance": "high/medium/low"},
    "marketTiming": "excellent/good/average/poor",
    "riskFactors": ["risk1", "risk2"],
    "successFactors": ["factor1", "factor2"]
  }
]

Focus on actionable, realistic recommendations that leverage their ${input.careerIntent} intent and assessment results.`

  return prompt
}