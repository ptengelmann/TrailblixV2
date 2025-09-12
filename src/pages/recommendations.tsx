import Head from 'next/head'
import React, { useState, useEffect, useMemo, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/router'
import { ai } from '@/lib/ai'

interface CareerRecommendation {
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
  }
}

interface UserProfile {
  currentRole: string
  experienceLevel: string
  industry: string
  skills: string[]
  careerGoals: string
  salaryExpectations?: number
  location: string
}

interface LearningPath {
  id?: string
  title: string
  description: string
  target_skills: string[]
  estimated_duration: string
  difficulty_level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  steps: Array<{
    title: string
    description: string
    step_type: 'course' | 'certification' | 'project' | 'reading' | 'practice'
    duration: string
    resources: {
      courses?: string[]
      books?: string[]
      websites?: string[]
    }
  }>
}

// Job Search Integration Component
interface JobSearchButtonsProps {
  jobTitle: string
  location: string
}

function JobSearchButtons({ jobTitle, location }: JobSearchButtonsProps) {
  const searchUrls = {
    linkedin: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(jobTitle)}&location=${encodeURIComponent(location)}`,
    indeed: `https://www.indeed.com/jobs?q=${encodeURIComponent(jobTitle)}&l=${encodeURIComponent(location)}`,
    glassdoor: `https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(jobTitle)}&locT=&locId=`
  }

  return (
    <div className="grid grid-cols-3 gap-2 mb-3">
      <Button 
        size="sm" 
        variant="outline"
        onClick={() => window.open(searchUrls.linkedin, '_blank')}
        className="text-xs border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
      >
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
        LinkedIn
      </Button>
      <Button 
        size="sm" 
        variant="outline"
        onClick={() => window.open(searchUrls.indeed, '_blank')}
        className="text-xs border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/10"
      >
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.6 0 12 0zm0 22C6.5 22 2 17.5 2 12S6.5 2 12 2s10 4.5 10 10-4.5 10-10 10z"/>
        </svg>
        Indeed
      </Button>
      <Button 
        size="sm" 
        variant="outline"
        onClick={() => window.open(searchUrls.glassdoor, '_blank')}
        className="text-xs border-green-500/30 text-green-400 hover:bg-green-500/10"
      >
        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
        Glassdoor
      </Button>
    </div>
  )
}

// Skill Gap Analyzer Component
interface SkillGapProps {
  userSkills: string[]
  requiredSkills: string[]
  skillsToDevelop: string[]
}

function SkillGapAnalyzer({ userSkills, requiredSkills, skillsToDevelop }: SkillGapProps) {
  const matchingSkills = requiredSkills.filter(skill => 
    userSkills.some(userSkill => 
      userSkill.toLowerCase().includes(skill.toLowerCase()) || 
      skill.toLowerCase().includes(userSkill.toLowerCase())
    )
  )

  const skillGapPercentage = Math.round((matchingSkills.length / requiredSkills.length) * 100)

  return (
    <div className="mb-6 p-4 bg-slate-700/20 rounded-2xl border border-slate-600/30">
      <div className="flex items-center justify-between mb-4">
        <h6 className="font-semibold text-white">Skill Match Analysis</h6>
        <span className={`text-lg font-bold ${skillGapPercentage >= 70 ? 'text-green-400' : skillGapPercentage >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
          {skillGapPercentage}%
        </span>
      </div>
      
      <div className="space-y-3">
        <div>
          <div className="flex items-center text-sm text-slate-400 mb-2">
            <svg className="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Skills You Have ({matchingSkills.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {matchingSkills.map((skill, index) => (
              <span key={index} className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-lg border border-green-500/30">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {skillsToDevelop.length > 0 && (
          <div>
            <div className="flex items-center text-sm text-slate-400 mb-2">
              <svg className="w-4 h-4 mr-2 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              Priority Skills to Develop ({skillsToDevelop.length})
            </div>
            <div className="flex flex-wrap gap-1">
              {skillsToDevelop.map((skill, index) => (
                <span key={index} className="px-2 py-1 bg-orange-500/20 text-orange-300 text-xs rounded-lg border border-orange-500/30">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Enhanced SearchFilter Component
interface SearchFilterProps {
  recommendations: CareerRecommendation[]
  onFilteredResults: (results: CareerRecommendation[]) => void
}

function SearchFilter({ recommendations, onFilteredResults }: SearchFilterProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndustry, setSelectedIndustry] = useState('')
  const [minMatchScore, setMinMatchScore] = useState(0)
  const [salaryRange, setSalaryRange] = useState<[number, number]>([0, 500000])

  const industries = useMemo(() => 
    Array.from(new Set(recommendations.map(rec => rec.industry))).sort(),
    [recommendations]
  )

  const maxSalary = useMemo(() => {
    if (recommendations.length === 0) return 500000
    return Math.max(...recommendations.map(rec => rec.salaryRange.max))
  }, [recommendations])

  const filteredRecommendations = useMemo(() => {
    if (!recommendations.length) return []

    let filtered = recommendations

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(rec => {
        const searchFields = [
          rec.jobTitle,
          rec.industry,
          rec.companyType,
          rec.reasoning,
          ...rec.skillsRequired,
          ...rec.skillsToDevelop
        ].map(field => field.toLowerCase())
        
        return searchFields.some(field => field.includes(searchLower))
      })
    }

    if (selectedIndustry) {
      filtered = filtered.filter(rec => rec.industry === selectedIndustry)
    }

    if (minMatchScore > 0) {
      filtered = filtered.filter(rec => rec.matchScore >= minMatchScore)
    }

    // Salary filter
    filtered = filtered.filter(rec => 
      rec.salaryRange.max >= salaryRange[0] && rec.salaryRange.min <= salaryRange[1]
    )

    return filtered.sort((a, b) => b.matchScore - a.matchScore)
  }, [recommendations, searchTerm, selectedIndustry, minMatchScore, salaryRange])

  const handleFilteredResults = useCallback(() => {
    onFilteredResults(filteredRecommendations)
  }, [filteredRecommendations, onFilteredResults])

  useEffect(() => {
    handleFilteredResults()
  }, [handleFilteredResults])

  const clearFilters = useCallback(() => {
    setSearchTerm('')
    setSelectedIndustry('')
    setMinMatchScore(0)
    setSalaryRange([0, maxSalary])
  }, [maxSalary])

  const hasActiveFilters = searchTerm || selectedIndustry || minMatchScore > 0 || salaryRange[0] > 0 || salaryRange[1] < maxSalary

  return (
    <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-6 border border-slate-700/50 mb-8">
      <div className="flex flex-col gap-6">
        {/* First Row - Search and Industry */}
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <div className="relative group">
              <Input
                type="text"
                placeholder="Search jobs, industries, skills, or companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                theme="dark"
                className="pl-12 pr-4 transition-all duration-200 group-hover:border-violet-500/50 focus:border-violet-500"
              />
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                <svg className="w-5 h-5 text-slate-400 group-hover:text-violet-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div className="lg:w-64">
            <div className="relative">
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 backdrop-blur-sm hover:border-violet-500/50 transition-all appearance-none cursor-pointer"
              >
                <option value="">All Industries ({industries.length})</option>
                {industries.map((industry) => (
                  <option key={industry} value={industry} className="bg-slate-800">
                    {industry}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Second Row - Match Score and Salary */}
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-48">
            <div className="space-y-3">
              <label className="flex items-center justify-between text-sm font-medium text-slate-300">
                <span>Min Match Score</span>
                <span className="text-violet-400 font-bold">{minMatchScore}%</span>
              </label>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={minMatchScore}
                  onChange={(e) => setMinMatchScore(Number(e.target.value))}
                  className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, rgb(139 92 246) 0%, rgb(139 92 246) ${minMatchScore}%, rgb(51 65 85) ${minMatchScore}%, rgb(51 65 85) 100%)`
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="space-y-3">
              <label className="flex items-center justify-between text-sm font-medium text-slate-300">
                <span>Salary Range</span>
                <span className="text-green-400 font-bold">
                  ${salaryRange[0].toLocaleString()} - ${salaryRange[1].toLocaleString()}
                </span>
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max={maxSalary}
                  step="5000"
                  value={salaryRange[0]}
                  onChange={(e) => setSalaryRange([Number(e.target.value), salaryRange[1]])}
                  className="flex-1 h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
                <input
                  type="range"
                  min="0"
                  max={maxSalary}
                  step="5000"
                  value={salaryRange[1]}
                  onChange={(e) => setSalaryRange([salaryRange[0], Number(e.target.value)])}
                  className="flex-1 h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="lg:w-32">
              <button
                onClick={clearFilters}
                className="w-full px-4 py-3 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 hover:border-violet-500/50 text-slate-300 hover:text-white rounded-xl transition-all duration-200 text-sm font-medium group"
              >
                <span className="flex items-center justify-center">
                  <svg className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear All
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Results Summary */}
        <div className="flex items-center justify-between text-sm border-t border-slate-700/50 pt-4">
          <div className="flex items-center space-x-4">
            <div className="text-slate-400">
              Showing <span className="text-white font-bold text-base">{filteredRecommendations.length}</span> of{' '}
              <span className="text-white font-bold text-base">{recommendations.length}</span> recommendations
            </div>
            
            {filteredRecommendations.length > 0 && (
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">
                  Avg. Match: <span className="text-violet-400 font-medium">
                    {Math.round(filteredRecommendations.reduce((acc, rec) => acc + rec.matchScore, 0) / filteredRecommendations.length)}%
                  </span>
                </span>
              </div>
            )}
          </div>

          {hasActiveFilters && (
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-pulse"></div>
                <span className="text-violet-400 text-xs font-medium">
                  {[searchTerm && 'Search', selectedIndustry && 'Industry', minMatchScore > 0 && 'Score', (salaryRange[0] > 0 || salaryRange[1] < maxSalary) && 'Salary'].filter(Boolean).join(' + ')} Applied
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Recommendations() {
  const { user } = useAuth()
  const router = useRouter()
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([])
  const [filteredRecommendations, setFilteredRecommendations] = useState<CareerRecommendation[]>([])
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [selectedRecommendation, setSelectedRecommendation] = useState<CareerRecommendation | null>(null)
  const [savedRecommendations, setSavedRecommendations] = useState<string[]>([])
  const [generatingLearningPath, setGeneratingLearningPath] = useState(false)
  const [currentLearningPath, setCurrentLearningPath] = useState<LearningPath | null>(null)

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  useEffect(() => {
    setFilteredRecommendations(recommendations)
  }, [recommendations])

  const loadUserData = async () => {
    try {
      setLoading(true)
      
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user!.id)
        .single()

      if (profileError) {
        console.error('Profile error:', profileError)
        setError('Please complete your profile first')
        return
      }

      setUserProfile({
        currentRole: profile.current_role || '',
        experienceLevel: profile.experience_level || 'entry',
        industry: profile.industry || '',
        skills: profile.skills || [],
        careerGoals: profile.career_goals || '',
        salaryExpectations: profile.salary_expectations,
        location: profile.location || ''
      })

      const { data: existingRecs, error: recsError } = await supabase
        .from('career_recommendations')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })

      if (existingRecs && !recsError) {
        const formattedRecs = existingRecs.map(rec => ({
          id: rec.id,
          jobTitle: rec.job_title,
          companyType: rec.company_type,
          industry: rec.industry,
          skillsRequired: rec.skills_required,
          skillsToDevelop: rec.skills_to_develop,
          matchScore: rec.match_score,
          salaryRange: rec.salary_range,
          growthPotential: rec.growth_potential,
          marketDemand: rec.market_demand,
          reasoning: rec.reasoning,
          learningPath: rec.learning_path
        }))
        setRecommendations(formattedRecs)
      }

    } catch (err: any) {
      console.error('Load error:', err)
      setError('Failed to load your data')
    } finally {
      setLoading(false)
    }
  }

  const generateRecommendations = async () => {
    if (!userProfile) {
      setError('Please complete your profile first')
      return
    }

    try {
      setGenerating(true)
      setError('')

      const aiInput = {
        currentRole: userProfile.currentRole,
        experienceLevel: userProfile.experienceLevel,
        industry: userProfile.industry,
        skills: userProfile.skills,
        careerGoals: userProfile.careerGoals,
        salaryExpectations: userProfile.salaryExpectations,
        location: userProfile.location
      }

      if (!aiInput.experienceLevel) {
        setError('Experience level is required. Please complete your profile.')
        return
      }

      if (!aiInput.skills || aiInput.skills.length === 0) {
        setError('Skills are required. Please complete your profile.')
        return
      }

      const aiRecommendations = await ai.generateCareerRecommendations(aiInput)

      const recommendationsToSave = aiRecommendations.map(rec => ({
        user_id: user!.id,
        job_title: rec.jobTitle,
        company_type: rec.companyType,
        industry: rec.industry,
        skills_required: rec.skillsRequired,
        skills_to_develop: rec.skillsToDevelop,
        match_score: rec.matchScore,
        salary_range: rec.salaryRange,
        growth_potential: rec.growthPotential,
        market_demand: rec.marketDemand,
        reasoning: rec.reasoning,
        learning_path: rec.learningPath || {}
      }))

      const { error: saveError } = await supabase
        .from('career_recommendations')
        .insert(recommendationsToSave)

      if (saveError) {
        console.error('Save error:', saveError)
      }

      setRecommendations(aiRecommendations)

    } catch (err: any) {
      console.error('Generation error:', err)
      setError('Failed to generate recommendations. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const saveRecommendation = useCallback(async (recId: string) => {
    if (savedRecommendations.includes(recId)) return
    
    setSavedRecommendations(prev => [...prev, recId])
    // Here you could add actual saving logic to a saved_recommendations table
  }, [savedRecommendations])

  const getMatchScoreColor = useCallback((score: number) => {
    if (score >= 80) return 'text-green-400 bg-green-500/20 border-green-500/30'
    if (score >= 60) return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
    return 'text-red-400 bg-red-500/20 border-red-500/30'
  }, [])

  const getScoreBarColor = useCallback((score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-600'
    if (score >= 60) return 'from-yellow-500 to-orange-600'
    return 'from-red-500 to-red-600'
  }, [])

  // Learning Path Functions
  const generateLearningPath = async (recommendation: CareerRecommendation) => {
    try {
      setGeneratingLearningPath(true)
      
      // Get auth token properly from Supabase
      const { data: { session } } = await supabase.auth.getSession()
      const authToken = session?.access_token
      
      const response = await fetch('/api/learning-paths/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authToken ? `Bearer ${authToken}` : ''
        },
        body: JSON.stringify({
          targetRole: recommendation.jobTitle,
          currentSkills: userProfile?.skills || [],
          skillsToLearn: recommendation.skillsToDevelop || [],
          experienceLevel: mapExperienceLevel(userProfile?.experienceLevel || 'mid'),
          careerIntent: 'skill_mastery',
          timeCommitment: '5-10 hours per week',
          budget: 'under $500'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to generate learning path')
      }

      const { learningPath, steps } = await response.json()
      
      setCurrentLearningPath({
        ...learningPath,
        steps: steps || []
      })
      
      setSelectedRecommendation(recommendation)

    } catch (error) {
      console.error('Learning path generation error:', error)
      setError('Failed to generate learning path. Showing basic recommendation instead.')
      setSelectedRecommendation(recommendation)
    } finally {
      setGeneratingLearningPath(false)
    }
  }

  const mapExperienceLevel = (level: string): 'beginner' | 'intermediate' | 'advanced' | 'expert' => {
    const mapping: Record<string, 'beginner' | 'intermediate' | 'advanced' | 'expert'> = {
      'entry': 'beginner',
      'mid': 'intermediate',
      'senior': 'advanced',
      'executive': 'expert'
    }
    return mapping[level] || 'intermediate'
  }

  const resetModal = () => {
    setSelectedRecommendation(null)
    setCurrentLearningPath(null)
    setGeneratingLearningPath(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-indigo-500/50 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
        </div>
      </div>
    )
  }

  return (
    <ProtectedRoute>
      <Head>
        <title>Career Recommendations - Traiblix</title>
        <meta name="description" content="AI-powered career recommendations tailored to your profile" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        {/* Enhanced Navigation */}
        <nav className="bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/25">
                  <span className="text-white font-bold text-lg">T</span>
                </div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  Traiblix
                </h1>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => router.push('/dashboard')}
                className="text-slate-300 hover:text-white hover:bg-slate-800/50 group transition-all"
              >
                <svg className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Dashboard
              </Button>
            </div>
          </div>
        </nav>

        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute top-3/4 left-1/2 w-64 h-64 bg-purple-600/5 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '4s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          {/* Enhanced Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium mb-6">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              AI-Powered Career Intelligence
            </div>
            <h2 className="text-5xl font-bold text-white mb-6 bg-gradient-to-r from-white via-violet-100 to-indigo-100 bg-clip-text text-transparent">
              Career Recommendations
            </h2>
            <p className="text-xl text-slate-400 max-w-4xl mx-auto leading-relaxed">
              Discover personalized career opportunities through advanced AI analysis of your profile, skills, and real-time market intelligence
            </p>
          </div>

          {/* Enhanced Error Display */}
          {error && (
            <div className="mb-8 p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-3xl backdrop-blur-sm group hover:bg-red-500/15 transition-all">
              <div className="flex items-start mb-4">
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6 mr-3 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-2">Action Required</h4>
                  <p className="text-red-300">{error}</p>
                </div>
              </div>
              {error.includes('profile') && (
                <Button 
                  size="sm" 
                  onClick={() => router.push('/profile')}
                  className="bg-red-600 hover:bg-red-700 shadow-lg"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Complete Profile
                </Button>
              )}
            </div>
          )}

          {/* Enhanced Generate Button */}
          {recommendations.length === 0 && !error && (
            <div className="text-center mb-12">
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-12 border border-slate-700/50 max-w-2xl mx-auto group hover:border-slate-600/50 transition-all">
                <div className="w-24 h-24 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-violet-500/25 group-hover:scale-105 transition-transform">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-3xl font-bold text-white mb-4">Ready for AI Analysis</h3>
                <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                  Our advanced neural networks will analyze your profile against millions of career trajectories 
                  to generate personalized recommendations tailored to your unique goals and market conditions.
                </p>
                <Button 
                  onClick={generateRecommendations}
                  disabled={generating || !userProfile}
                  size="lg"
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-xl hover:shadow-violet-500/25 text-lg px-8 py-4 group-hover:scale-105 transition-all"
                >
                  {generating ? (
                    <div className="flex items-center">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                      Analyzing Your Profile...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Generate AI Recommendations
                    </div>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Enhanced Recommendations with Search */}
          {recommendations.length > 0 && (
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                  <h3 className="text-3xl font-bold text-white mb-2">Your Personalized Recommendations</h3>
                  <p className="text-slate-400 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Based on your profile analysis and market intelligence
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={generateRecommendations}
                  disabled={generating}
                  className="border-violet-500/50 text-violet-400 hover:text-white hover:border-violet-500 hover:bg-violet-600/20 group transition-all"
                >
                  {generating ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin mr-2"></div>
                      Generating...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <svg className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Refresh Recommendations
                    </div>
                  )}
                </Button>
              </div>

              {/* Enhanced Search Filter */}
              <SearchFilter 
                recommendations={recommendations}
                onFilteredResults={setFilteredRecommendations}
              />

              {/* Enhanced Recommendations Grid */}
              <div className="grid gap-8">
                {filteredRecommendations.map((rec, index) => (
                  <div 
                    key={rec.id || index}
                    className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50 hover:border-slate-600/50 transition-all duration-500 group hover:shadow-2xl hover:shadow-violet-500/10"
                  >
                    <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-8">
                      {/* Enhanced Main Content */}
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-6 gap-4">
                          <div className="flex-1">
                            <div className="flex items-start gap-3 mb-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0H8m8 0v2a2 2 0 01-2 2H10a2 2 0 01-2-2V6" />
                                </svg>
                              </div>
                              <div>
                                <h4 className="text-3xl font-bold text-white mb-2 group-hover:text-violet-100 transition-colors">{rec.jobTitle}</h4>
                                <p className="text-slate-400 text-lg flex items-center">
                                  <span>{rec.companyType}</span>
                                  <span className="mx-2">•</span>
                                  <span className="text-violet-400">{rec.industry}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className={`px-6 py-3 rounded-2xl text-lg font-bold border ${getMatchScoreColor(rec.matchScore)} group-hover:scale-105 transition-transform`}>
                            {rec.matchScore}% Match
                          </div>
                        </div>

                        <p className="text-slate-300 mb-6 leading-relaxed text-lg">{rec.reasoning}</p>

                        {/* Skill Gap Analysis */}
                        {userProfile && (
                          <SkillGapAnalyzer
                            userSkills={userProfile.skills}
                            requiredSkills={rec.skillsRequired}
                            skillsToDevelop={rec.skillsToDevelop}
                          />
                        )}

                        {/* Enhanced Skills Section */}
                        <div className="grid md:grid-cols-2 gap-8">
                          {/* Skills Required */}
                          <div>
                            <h5 className="font-bold text-white mb-4 text-lg flex items-center">
                              <svg className="w-5 h-5 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Skills Required ({rec.skillsRequired.length})
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {rec.skillsRequired.map((skill, skillIndex) => (
                                <span key={skillIndex} className="px-3 py-2 bg-blue-500/20 text-blue-300 text-sm rounded-xl border border-blue-500/30 hover:bg-blue-500/30 hover:scale-105 transition-all cursor-default">
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Skills to Develop */}
                          {rec.skillsToDevelop.length > 0 && (
                            <div>
                              <h5 className="font-bold text-white mb-4 text-lg flex items-center">
                                <svg className="w-5 h-5 mr-2 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Skills to Develop ({rec.skillsToDevelop.length})
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {rec.skillsToDevelop.map((skill, skillIndex) => (
                                  <span key={skillIndex} className="px-3 py-2 bg-orange-500/20 text-orange-300 text-sm rounded-xl border border-orange-500/30 hover:bg-orange-500/30 hover:scale-105 transition-all cursor-default">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Enhanced Stats Sidebar */}
                      <div className="xl:w-80">
                        <div className="bg-slate-700/30 rounded-2xl p-6 border border-slate-600/30 group-hover:bg-slate-700/40 transition-all">
                          {/* Enhanced Salary Range */}
                          <div className="mb-6">
                            <h6 className="text-sm font-medium text-slate-400 mb-3 flex items-center">
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                              </svg>
                              Expected Salary Range
                            </h6>
                            <p className="text-2xl font-bold text-white">
                              ${rec.salaryRange.min.toLocaleString()} - ${rec.salaryRange.max.toLocaleString()}
                            </p>
                            <p className="text-sm text-slate-400 mt-1">Per year</p>
                          </div>

                          {/* Enhanced Metrics */}
                          <div className="space-y-6">
                            {/* Growth Potential */}
                            <div>
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-sm font-medium text-slate-300 flex items-center">
                                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                  </svg>
                                  Growth Potential
                                </span>
                                <span className="text-lg font-bold text-white">{rec.growthPotential}%</span>
                              </div>
                              <div className="w-full bg-slate-600 rounded-full h-3 overflow-hidden">
                                <div 
                                  className={`bg-gradient-to-r ${getScoreBarColor(rec.growthPotential)} h-3 rounded-full transition-all duration-1000 ease-out shadow-lg`}
                                  style={{ width: `${rec.growthPotential}%` }}
                                />
                              </div>
                            </div>

                            {/* Market Demand */}
                            <div>
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-sm font-medium text-slate-300 flex items-center">
                                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                  </svg>
                                  Market Demand
                                </span>
                                <span className="text-lg font-bold text-white">{rec.marketDemand}%</span>
                              </div>
                              <div className="w-full bg-slate-600 rounded-full h-3 overflow-hidden">
                                <div 
                                  className={`bg-gradient-to-r ${getScoreBarColor(rec.marketDemand)} h-3 rounded-full transition-all duration-1000 ease-out shadow-lg`}
                                  style={{ width: `${rec.marketDemand}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Job Search Integration */}
                          <div className="mt-6 pt-6 border-t border-slate-600/30">
                            <h6 className="text-sm font-medium text-slate-400 mb-3">Find Jobs</h6>
                            <JobSearchButtons 
                              jobTitle={rec.jobTitle}
                              location={userProfile?.location || ''}
                            />
                          </div>

                          {/* Enhanced Actions */}
                          <div className="space-y-3">
                            <Button 
                              size="sm" 
                              className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/25 group-hover:scale-105 transition-all"
                              onClick={() => generateLearningPath(rec)}
                              disabled={generatingLearningPath}
                            >
                              {generatingLearningPath ? (
                                <>
                                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                                  Generating Path...
                                </>
                              ) : (
                                <>
                                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                  </svg>
                                  Generate Learning Path
                                </>
                              )}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className={`w-full transition-all ${
                                savedRecommendations.includes(rec.id || `${index}`)
                                  ? 'border-green-500/50 text-green-400 bg-green-500/10'
                                  : 'border-slate-600 text-slate-300 hover:text-white hover:border-slate-500 hover:bg-slate-700/50'
                              }`}
                              onClick={() => rec.id && saveRecommendation(rec.id)}
                              disabled={savedRecommendations.includes(rec.id || `${index}`)}
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                              </svg>
                              {savedRecommendations.includes(rec.id || `${index}`) ? 'Saved' : 'Save Recommendation'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Enhanced No Results Message */}
              {filteredRecommendations.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-slate-700/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No recommendations match your filters</h3>
                  <p className="text-slate-400 text-lg mb-6">Try adjusting your search terms or clearing some filters to see more results</p>
                  <div className="flex items-center justify-center space-x-4">
                    <div className="flex items-center px-3 py-1 bg-slate-800/50 rounded-lg text-sm text-slate-400">
                      <span>Total recommendations: {recommendations.length}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Enhanced Modal */}
          {selectedRecommendation && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="bg-slate-900 rounded-3xl border border-slate-700 max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
                {/* Modal Header */}
                <div className="flex items-center justify-between p-8 border-b border-slate-700/50">
                  <div>
                    <h3 className="text-3xl font-bold text-white mb-2">{selectedRecommendation.jobTitle}</h3>
                    <p className="text-slate-400 text-lg">Learning Path & Career Development</p>
                  </div>
                  <button
                    onClick={resetModal}
                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all group"
                  >
                    <svg className="w-6 h-6 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-8 max-h-[calc(90vh-200px)] overflow-y-auto">
                  {currentLearningPath ? (
                    <div className="space-y-8">
                      {/* Learning Path Overview */}
                      <div className="p-6 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-2xl">
                        <h4 className="text-xl font-bold text-white mb-3">{currentLearningPath.title}</h4>
                        <p className="text-violet-300 mb-4">{currentLearningPath.description}</p>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-slate-400">Duration:</span>
                            <span className="text-white font-medium ml-2">{currentLearningPath.estimated_duration}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Difficulty:</span>
                            <span className={`font-medium ml-2 capitalize ${
                              currentLearningPath.difficulty_level === 'beginner' ? 'text-green-400' :
                              currentLearningPath.difficulty_level === 'intermediate' ? 'text-yellow-400' :
                              currentLearningPath.difficulty_level === 'advanced' ? 'text-orange-400' :
                              'text-red-400'
                            }`}>{currentLearningPath.difficulty_level}</span>
                          </div>
                        </div>
                      </div>

                      {/* Learning Steps */}
                      <div>
                        <h4 className="text-xl font-bold text-white mb-6 flex items-center">
                          <svg className="w-6 h-6 mr-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h2m0-4h8m0 4H9m0-10V7a2 2 0 012-2h2" />
                          </svg>
                          Learning Steps ({currentLearningPath.steps.length})
                        </h4>
                        
                        <div className="space-y-4">
                          {currentLearningPath.steps.map((step, index) => (
                            <div key={index} className="p-6 bg-slate-800/40 rounded-2xl border border-slate-700/30 hover:border-blue-500/30 transition-all group">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-start space-x-4">
                                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white font-bold ${
                                    step.step_type === 'course' ? 'bg-blue-600' :
                                    step.step_type === 'certification' ? 'bg-green-600' :
                                    step.step_type === 'project' ? 'bg-purple-600' :
                                    step.step_type === 'reading' ? 'bg-orange-600' :
                                    'bg-indigo-600'
                                  }`}>
                                    {index + 1}
                                  </div>
                                  <div className="flex-1">
                                    <h5 className="text-lg font-bold text-white group-hover:text-blue-200 transition-colors">{step.title}</h5>
                                    <p className="text-slate-400 mt-1">{step.description}</p>
                                    <div className="flex items-center mt-3 space-x-4 text-sm">
                                      <span className={`px-3 py-1 rounded-lg capitalize ${
                                        step.step_type === 'course' ? 'bg-blue-500/20 text-blue-300' :
                                        step.step_type === 'certification' ? 'bg-green-500/20 text-green-300' :
                                        step.step_type === 'project' ? 'bg-purple-500/20 text-purple-300' :
                                        step.step_type === 'reading' ? 'bg-orange-500/20 text-orange-300' :
                                        'bg-indigo-500/20 text-indigo-300'
                                      }`}>{step.step_type}</span>
                                      <span className="text-slate-500">{step.duration}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Resources */}
                              {step.resources && (
                                <div className="mt-4 pl-14">
                                  {step.resources.courses && (
                                    <div className="mb-3">
                                      <span className="text-sm font-medium text-slate-400">Courses: </span>
                                      <span className="text-sm text-slate-300">{step.resources.courses.join(', ')}</span>
                                    </div>
                                  )}
                                  {step.resources.books && (
                                    <div className="mb-3">
                                      <span className="text-sm font-medium text-slate-400">Books: </span>
                                      <span className="text-sm text-slate-300">{step.resources.books.join(', ')}</span>
                                    </div>
                                  )}
                                  {step.resources.websites && (
                                    <div className="mb-3">
                                      <span className="text-sm font-medium text-slate-400">Resources: </span>
                                      <span className="text-sm text-slate-300">{step.resources.websites.join(', ')}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Target Skills */}
                      <div>
                        <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                          <svg className="w-6 h-6 mr-3 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          Skills You'll Master
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {currentLearningPath.target_skills.map((skill, index) => (
                            <span key={index} className="px-3 py-2 bg-violet-500/20 text-violet-300 text-sm rounded-xl border border-violet-500/30">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : selectedRecommendation?.learningPath ? (
                    // Fallback to basic learning path if generation failed
                    <div className="space-y-8">
                      {selectedRecommendation.learningPath.courses && (
                        <div>
                          <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                            <svg className="w-6 h-6 mr-3 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13" />
                            </svg>
                            Recommended Courses
                          </h4>
                          <div className="space-y-3">
                            {selectedRecommendation.learningPath.courses.map((course, index) => (
                              <div key={index} className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                                <p className="text-slate-300">{course}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {selectedRecommendation.learningPath.certifications && (
                        <div>
                          <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                            <svg className="w-6 h-6 mr-3 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Certifications
                          </h4>
                          <div className="space-y-3">
                            {selectedRecommendation.learningPath.certifications.map((cert, index) => (
                              <div key={index} className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                                <p className="text-slate-300">{cert}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {selectedRecommendation.learningPath.timeline && (
                        <div>
                          <h4 className="text-xl font-bold text-white mb-4 flex items-center">
                            <svg className="w-6 h-6 mr-3 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Timeline
                          </h4>
                          <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/30">
                            <p className="text-slate-300">{selectedRecommendation.learningPath.timeline}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <div className="w-20 h-20 bg-slate-700/50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13" />
                        </svg>
                      </div>
                      <h4 className="text-2xl font-bold text-white mb-4">Generate Learning Path</h4>
                      <p className="text-slate-400 text-lg max-w-md mx-auto mb-6">
                        Click "Generate Learning Path" to create a personalized step-by-step guide for this career opportunity.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}