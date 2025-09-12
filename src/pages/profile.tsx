import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/router'

interface ProfileData {
  currentRoleTitle: string
  jobTitle: string
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive'
  industry: string
  location: string
  skills: string[]
  careerGoals: string
  salaryExpectations: string
  careerIntent: 'explore_options' | 'current_role_growth' | 'career_transition' | 'next_level_up' | 'skill_mastery' | 'entrepreneurship' | 'return_to_work'
  intentAnswers: Record<string, string>
  currentJobSatisfaction: number
  specificChallenges: string[]
  targetTimeframe: string
  careerPriorities: string[]
  preferredWorkEnvironment: 'remote' | 'hybrid' | 'onsite' | 'flexible' | ''
  availability: 'full_time' | 'part_time' | 'contract' | 'consulting'
  relocationWillingness: boolean
  certifications: string[]
  languages: string[]
  portfolioUrl: string
  linkedinUrl: string
}

const COMMON_SKILLS = [
  'JavaScript', 'Python', 'React', 'Node.js', 'TypeScript', 'AWS', 'Docker', 
  'Machine Learning', 'Data Analysis', 'Project Management', 'Leadership',
  'Communication', 'Problem Solving', 'SQL', 'Git', 'Agile', 'Marketing',
  'Sales', 'Design', 'UX/UI', 'Digital Marketing', 'Content Writing',
  'Customer Service', 'Finance', 'Accounting', 'Operations', 'Strategy',
  'Kubernetes', 'GraphQL', 'MongoDB', 'PostgreSQL', 'Redis', 'Microservices',
  'DevOps', 'CI/CD', 'Terraform', 'Figma', 'Photoshop', 'Excel', 'Tableau',
  'Java', 'C++', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin'
]

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'Retail', 'Manufacturing',
  'Consulting', 'Media & Entertainment', 'Real Estate', 'Automotive', 
  'Energy', 'Government', 'Non-profit', 'Telecommunications', 'Transportation',
  'Food & Beverage', 'Fashion', 'Sports', 'Travel & Tourism', 'Aerospace',
  'Biotechnology', 'Gaming', 'E-commerce', 'Fintech', 'EdTech', 'Other'
]

const CAREER_INTENTS = [
  {
    value: 'explore_options',
    title: 'Explore Career Options',
    description: 'I\'m new to career planning and want to understand my possibilities',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    questions: [
      'What industries or types of work interest you most?',
      'What are your strongest skills or talents?',
      'What kind of work environment do you prefer?',
      'What are your long-term career aspirations?'
    ]
  },
  {
    value: 'current_role_growth',
    title: 'Excel in Current Role',
    description: 'I want to perform better, get promoted, or increase my impact in my current position',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    questions: [
      'What specific challenges are you facing in your current role?',
      'What skills do you feel you need to develop to excel?',
      'What promotion or advancement are you targeting?',
      'What feedback have you received from managers or peers?'
    ]
  },
  {
    value: 'career_transition',
    title: 'Change Career Path',
    description: 'I want to transition to a different role, industry, or career entirely',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
    questions: [
      'What industry or role are you interested in moving to?',
      'What is motivating this career change?',
      'What timeline are you working with for this transition?',
      'What concerns do you have about making this change?'
    ]
  },
  {
    value: 'next_level_up',
    title: 'Level Up My Career',
    description: 'I want strategic guidance on the next step in my career progression',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
    ),
    questions: [
      'Where do you see yourself in 2-3 years?',
      'What type of leadership or senior role interests you?',
      'What gaps do you see between your current level and target level?',
      'What industries or company sizes appeal to you?'
    ]
  },
  {
    value: 'skill_mastery',
    title: 'Develop Specific Skills',
    description: 'I want to build particular skills for market relevance and career growth',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    questions: [
      'What specific skills do you want to develop?',
      'How do these skills relate to your current or target role?',
      'What learning format works best for you?',
      'What timeline do you have for skill development?'
    ]
  },
  {
    value: 'entrepreneurship',
    title: 'Start My Own Business',
    description: 'I want to become an entrepreneur and start my own company',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    questions: [
      'What type of business or industry interests you?',
      'Do you have a specific business idea or product in mind?',
      'What resources (financial, network, skills) do you currently have?',
      'What is your timeline for launching your business?'
    ]
  }
]

const CAREER_PRIORITIES = [
  'High Salary', 'Work-Life Balance', 'Career Growth', 'Job Security',
  'Meaningful Work', 'Learning Opportunities', 'Flexible Schedule',
  'Remote Work', 'Leadership Opportunities', 'Creative Expression',
  'Technical Challenges', 'Team Collaboration', 'Autonomy', 'Travel',
  'Startup Environment', 'Large Company Stability', 'Social Impact'
]

export default function Profile() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [currentStep, setCurrentStep] = useState(1)
  const [profileData, setProfileData] = useState<ProfileData>({
    currentRoleTitle: '',
    jobTitle: '',
    experienceLevel: 'mid',
    industry: '',
    location: '',
    skills: [],
    careerGoals: '',
    salaryExpectations: '',
    careerIntent: 'explore_options',
    intentAnswers: {},
    currentJobSatisfaction: 5,
    specificChallenges: [],
    targetTimeframe: '',
    careerPriorities: [],
    preferredWorkEnvironment: '',
    availability: 'full_time',
    relocationWillingness: false,
    certifications: [],
    languages: ['English'],
    portfolioUrl: '',
    linkedinUrl: ''
  })

  useEffect(() => {
    if (user) {
      loadProfile()
    }
  }, [user])

  const loadProfile = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle()

      if (data && !error) {
        setProfileData({
          currentRoleTitle: data.current_role_title || '',
          jobTitle: data.job_title || data.current_role_title || '',
          experienceLevel: data.experience_level || 'mid',
          industry: data.industry || '',
          location: data.location || '',
          skills: data.skills || [],
          careerGoals: data.career_goals || '',
          salaryExpectations: data.salary_expectations ? data.salary_expectations.toString() : '',
          careerIntent: data.career_intent || 'explore_options',
          intentAnswers: data.intent_answers || {},
          currentJobSatisfaction: data.current_job_satisfaction || 5,
          specificChallenges: data.specific_challenges || [],
          targetTimeframe: data.target_timeframe || '',
          careerPriorities: data.career_priorities || [],
          preferredWorkEnvironment: data.preferred_work_environment || '',
          availability: data.availability || 'full_time',
          relocationWillingness: data.relocation_willingness || false,
          certifications: data.certifications || [],
          languages: data.languages || ['English'],
          portfolioUrl: data.portfolio_url || '',
          linkedinUrl: data.linkedin_url || ''
        })
      }
    } catch (err) {
      console.log('No existing profile found or error loading:', err)
    } finally {
      setLoading(false)
    }
  }

  // Add this function right after your imports (around line 50):
const calculateProfileCompletion = (data: ProfileData): number => {
  let score = 0
  const checks = [
    { condition: !!data.jobTitle?.trim(), weight: 15, name: 'Job Title' },
    { condition: !!data.experienceLevel, weight: 10, name: 'Experience Level' },
    { condition: !!data.industry?.trim(), weight: 10, name: 'Industry' },
    { condition: !!data.location?.trim(), weight: 8, name: 'Location' },
    { condition: data.skills.length >= 3, weight: 20, name: 'Skills (3+)' },
    { condition: !!data.careerGoals?.trim(), weight: 15, name: 'Career Goals' },
    { condition: data.careerPriorities.length >= 3, weight: 10, name: 'Career Priorities (3+)' },
    { condition: !!data.careerIntent, weight: 5, name: 'Career Intent' },
    { condition: Object.keys(data.intentAnswers).length >= 3, weight: 10, name: 'Intent Details' },
    { condition: !!data.salaryExpectations?.trim(), weight: 2, name: 'Salary Expectations' },
    { condition: !!data.preferredWorkEnvironment, weight: 2, name: 'Work Environment' },
    { condition: !!data.portfolioUrl?.trim() || !!data.linkedinUrl?.trim(), weight: 3, name: 'Professional Links' }
  ]
  
  checks.forEach(({ condition, weight }) => {
    if (condition) score += weight
  })
  
  return Math.min(Math.max(score, 0), 100)
}

  const saveProfile = async () => {
    try {
      setSaving(true)
      setError('')

      // Validate required fields
      if (!profileData.jobTitle || !profileData.experienceLevel || !profileData.industry) {
        setError('Please fill in all required fields (Job Title, Experience Level, Industry)')
        return
      }

      if (profileData.skills.length === 0) {
        setError('Please select at least one skill')
        return
      }

      // ADD THIS LINE: Calculate profile completion score
    const profileCompletion = calculateProfileCompletion(profileData)
    console.log(`Calculated profile completion: ${profileCompletion}%`)


      const profilePayload = {
      user_id: user!.id,
      current_role_title: profileData.jobTitle,
      job_title: profileData.jobTitle,
      experience_level: profileData.experienceLevel,
      industry: profileData.industry,
      location: profileData.location,
      skills: profileData.skills,
      career_goals: profileData.careerGoals,
      salary_expectations: profileData.salaryExpectations && profileData.salaryExpectations !== '' 
        ? parseInt(profileData.salaryExpectations) 
        : null,
      career_intent: profileData.careerIntent,
      intent_answers: profileData.intentAnswers,
      current_job_satisfaction: profileData.currentJobSatisfaction,
      specific_challenges: profileData.specificChallenges,
      target_timeframe: profileData.targetTimeframe,
      career_priorities: profileData.careerPriorities,
      preferred_work_environment: profileData.preferredWorkEnvironment || null,
      availability: profileData.availability,
      relocation_willingness: profileData.relocationWillingness,
      certifications: profileData.certifications,
      languages: profileData.languages,
      portfolio_url: profileData.portfolioUrl || null,
      linkedin_url: profileData.linkedinUrl || null,
      profile_completion_score: profileCompletion, // ADD THIS LINE
      onboarding_completed: true,
      last_active: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle()

      if (existingProfile) {
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update(profilePayload)
          .eq('user_id', user!.id)
        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase
          .from('user_profiles')
          .insert([profilePayload])
        if (insertError) throw insertError
      }

      // Award profile completion achievement
      try {
        const { error: achievementError } = await supabase
          .from('user_achievements')
          .upsert([{
            user_id: user!.id,
            achievement_type: 'profile',
            title: 'Profile Master',
            description: 'Completed your comprehensive career profile',
            points: 150,
            rarity: 'rare',
            category: 'profile_completion'
          }], {
            onConflict: 'user_id,title',
            ignoreDuplicates: true
          })

        if (achievementError) {
          console.error('Achievement error:', achievementError)
        }
      } catch (achievementErr) {
        console.error('Error awarding achievement:', achievementErr)
      }

      setSuccess('Profile saved successfully!')
      setTimeout(() => {
        router.push('/dashboard')
      }, 1500)
    } catch (err: any) {
      console.error('Save error:', err)
      setError(err.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const toggleSkill = (skill: string) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }))
  }

  const addCustomSkill = (skill: string) => {
    if (skill.trim() && !profileData.skills.includes(skill.trim())) {
      setProfileData(prev => ({
        ...prev,
        skills: [...prev.skills, skill.trim()]
      }))
    }
  }

  const removeSkill = (skill: string) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }))
  }

  const togglePriority = (priority: string) => {
    setProfileData(prev => ({
      ...prev,
      careerPriorities: prev.careerPriorities.includes(priority)
        ? prev.careerPriorities.filter(p => p !== priority)
        : [...prev.careerPriorities, priority]
    }))
  }

  const nextStep = () => {
    if (currentStep < 7) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return profileData.jobTitle && profileData.experienceLevel && profileData.industry
      case 2:
        return profileData.location
      case 3:
        return profileData.skills.length > 0
      case 4:
        return profileData.careerGoals && profileData.careerPriorities.length > 0
      case 5:
        return profileData.careerIntent
      case 6:
        const selectedIntent = CAREER_INTENTS.find(i => i.value === profileData.careerIntent)
        return selectedIntent ? selectedIntent.questions.every((_, index) => 
          profileData.intentAnswers[`q${index}`]?.trim()
        ) : false
      case 7:
        return true // Optional step
      default:
        return true
    }
  }

  const selectedIntent = CAREER_INTENTS.find(intent => intent.value === profileData.careerIntent)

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
        <title>Complete Your Profile - Traiblix</title>
        <meta name="description" content="Build your comprehensive career profile with AI-powered insights" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        {/* Enhanced Navigation */}
        <nav className="bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/50 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/25">
                  <span className="text-white font-bold text-xl">T</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
                    Traiblix
                  </h1>
                  <div className="text-xs text-slate-500">Profile Builder</div>
                </div>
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

        {/* Enhanced Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-600/3 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '4s' }} />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 py-12">
          {/* Enhanced Progress Header */}
          <div className="mb-12">
            <div className="text-center mb-8">
              <h2 className="text-5xl font-bold text-white mb-4">Build Your Career Profile</h2>
              <p className="text-xl text-slate-400 max-w-3xl mx-auto">
                Create a comprehensive profile to unlock AI-powered career recommendations tailored specifically for you
              </p>
            </div>
            
            <div className="flex items-center justify-between mb-6">
              <div className="text-sm font-medium text-slate-400">
                Step {currentStep} of 7
              </div>
              <div className="text-sm text-violet-400 font-medium">
                {Math.round((currentStep / 7) * 100)}% Complete
              </div>
            </div>
            
            {/* Enhanced Progress Bar */}
            <div className="w-full bg-slate-800/60 rounded-full h-3 mb-4 overflow-hidden backdrop-blur-sm border border-slate-700/50">
              <div 
                className="bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 h-3 rounded-full transition-all duration-700 ease-out shadow-lg"
                style={{ width: `${(currentStep / 7) * 100}%` }}
              />
            </div>
            
            <div className="grid grid-cols-7 gap-2 text-xs text-slate-500">
              {['Basic', 'Location', 'Skills', 'Goals', 'Intent', 'Details', 'Extras'].map((step, index) => (
                <div key={index} className={`text-center ${index < currentStep ? 'text-violet-400' : ''}`}>
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced Messages */}
          {error && (
            <div className="mb-8 p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-3xl backdrop-blur-sm">
              <div className="flex items-start">
                <svg className="w-6 h-6 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div>
                  <h4 className="font-semibold mb-1">Please fix the following:</h4>
                  <p>{error}</p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="mb-8 p-6 bg-green-500/10 border border-green-500/20 text-green-400 rounded-3xl backdrop-blur-sm">
              <div className="flex items-center">
                <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {success}
              </div>
            </div>
          )}

          {/* Enhanced Form Container */}
          <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-10 border border-slate-700/50 shadow-2xl">
            
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-violet-500/25">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">Basic Information</h3>
                  <p className="text-slate-400 text-lg">Tell us about your current professional situation</p>
                </div>

                <Input
                  label="Current Job Title *"
                  value={profileData.jobTitle}
                  onChange={(e) => setProfileData(prev => ({ 
                    ...prev, 
                    jobTitle: e.target.value,
                    currentRoleTitle: e.target.value 
                  }))}
                  placeholder="e.g., Senior Software Developer, Marketing Manager, Student"
                  required
                  theme="dark"
                  size="lg"
                />

                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-6">Experience Level *</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { value: 'entry', label: 'Entry Level', desc: '0-2 years experience' },
                      { value: 'mid', label: 'Mid Level', desc: '3-5 years experience' },
                      { value: 'senior', label: 'Senior Level', desc: '6-10 years experience' },
                      { value: 'executive', label: 'Executive Level', desc: '10+ years experience' }
                    ].map((level) => (
                      <button
                        key={level.value}
                        type="button"
                        onClick={() => setProfileData(prev => ({ ...prev, experienceLevel: level.value as any }))}
                        className={`group p-6 rounded-2xl border-2 text-left transition-all duration-300 ${
                          profileData.experienceLevel === level.value
                            ? 'border-violet-500 bg-violet-500/10 shadow-2xl shadow-violet-500/20 scale-105'
                            : 'border-slate-600 hover:border-violet-400/50 bg-slate-700/20 hover:bg-slate-700/40 hover:scale-102'
                        }`}
                      >
                        <div className="font-semibold text-white text-lg mb-2 group-hover:text-violet-100 transition-colors">{level.label}</div>
                        <div className="text-slate-400 group-hover:text-slate-300 transition-colors">{level.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-4">Industry *</label>
                  <select
                    value={profileData.industry}
                    onChange={(e) => setProfileData(prev => ({ ...prev, industry: e.target.value }))}
                    className="w-full px-6 py-4 bg-slate-700/50 border border-slate-600 rounded-2xl text-white text-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 hover:border-slate-500 transition-all"
                    required
                  >
                    <option value="">Select your industry</option>
                    {INDUSTRIES.map(industry => (
                      <option key={industry} value={industry} className="bg-slate-800">{industry}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 2: Location & Preferences */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-blue-500/25">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">Location & Work Preferences</h3>
                  <p className="text-slate-400 text-lg">Where are you based and how do you prefer to work?</p>
                </div>

                <Input
                  label="Location *"
                  value={profileData.location}
                  onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., San Francisco, CA or Remote"
                  required
                  theme="dark"
                  size="lg"
                />

                <Input
                  label="Salary Expectations (Annual, USD - Optional)"
                  type="number"
                  value={profileData.salaryExpectations}
                  onChange={(e) => setProfileData(prev => ({ ...prev, salaryExpectations: e.target.value }))}
                  placeholder="e.g., 75000"
                  theme="dark"
                  size="lg"
                />

                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-4">
                    Current Job Satisfaction (1-10)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={profileData.currentJobSatisfaction}
                    onChange={(e) => setProfileData(prev => ({ ...prev, currentJobSatisfaction: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-sm text-slate-400 mt-2">
                    <span>Very Unsatisfied</span>
                    <span className="text-violet-400 font-medium">{profileData.currentJobSatisfaction}/10</span>
                    <span>Very Satisfied</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Skills & Expertise */}
            {currentStep === 3 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-purple-500/25">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">Skills & Expertise</h3>
                  <p className="text-slate-400 text-lg">Select your current skills and areas of expertise</p>
                </div>

                {/* Selected Skills Display */}
                {profileData.skills.length > 0 && (
                  <div className="mb-8">
                    <label className="block text-lg font-medium text-slate-300 mb-4">Selected Skills ({profileData.skills.length}):</label>
                    <div className="flex flex-wrap gap-3">
                      {profileData.skills.map(skill => (
                        <span 
                          key={skill}
                          className="group inline-flex items-center px-4 py-2 rounded-2xl text-sm bg-violet-500/20 text-violet-300 border border-violet-500/30 hover:bg-violet-500/30 transition-all cursor-pointer"
                          onClick={() => removeSkill(skill)}
                        >
                          {skill}
                          <svg className="ml-2 w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Common Skills Grid */}
                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-4">Choose from common skills:</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {COMMON_SKILLS.map(skill => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`group p-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                          profileData.skills.includes(skill)
                            ? 'bg-violet-500/20 border-2 border-violet-500/50 text-violet-300 scale-105'
                            : 'bg-slate-700/50 border-2 border-slate-600 text-slate-300 hover:border-slate-500 hover:bg-slate-700/70 hover:scale-105'
                        }`}
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Skill Input */}
                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-4">Add custom skill:</label>
                  <Input
                    placeholder="Type a skill and press Enter"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addCustomSkill((e.target as HTMLInputElement).value)
                        ;(e.target as HTMLInputElement).value = ''
                      }
                    }}
                    theme="dark"
                    size="lg"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Career Goals & Priorities */}
            {currentStep === 4 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-green-500/25">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">Career Goals & Priorities</h3>
                  <p className="text-slate-400 text-lg">What drives your career decisions?</p>
                </div>

                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-4">
                    Describe your career goals and aspirations *
                  </label>
                  <textarea
                    value={profileData.careerGoals}
                    onChange={(e) => setProfileData(prev => ({ ...prev, careerGoals: e.target.value }))}
                    placeholder="e.g., I want to transition into a leadership role in tech, focusing on product management and team building..."
                    rows={6}
                    className="w-full px-6 py-4 bg-slate-700/50 border border-slate-600 rounded-2xl text-white text-lg placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none hover:border-slate-500 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-slate-300 mb-6">
                    Career Priorities * (Select 3-5 most important)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {CAREER_PRIORITIES.map(priority => (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => togglePriority(priority)}
                        className={`group p-4 rounded-2xl text-sm font-medium transition-all duration-200 ${
                          profileData.careerPriorities.includes(priority)
                            ? 'bg-green-500/20 border-2 border-green-500/50 text-green-300 scale-105'
                            : 'bg-slate-700/50 border-2 border-slate-600 text-slate-300 hover:border-slate-500 hover:bg-slate-700/70 hover:scale-105'
                        }`}
                      >
                        {priority}
                      </button>
                    ))}
                  </div>
                  <div className="text-sm text-slate-500 mt-4">
                    Selected: {profileData.careerPriorities.length} / 5
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Career Intent */}
            {currentStep === 5 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-600 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-orange-500/25">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">What's Your Main Focus?</h3>
                  <p className="text-slate-400 text-lg">Choose what best describes your current career priority</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {CAREER_INTENTS.map((intent) => (
                    <button
                      key={intent.value}
                      type="button"
                      onClick={() => setProfileData(prev => ({ ...prev, careerIntent: intent.value as any }))}
                      className={`group p-8 rounded-3xl border-2 text-left transition-all duration-300 ${
                        profileData.careerIntent === intent.value
                          ? 'border-violet-500 bg-violet-500/10 shadow-2xl shadow-violet-500/20 scale-105'
                          : 'border-slate-600 hover:border-violet-400/50 bg-slate-700/20 hover:bg-slate-700/40 hover:scale-102'
                      }`}
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                        {intent.icon}
                      </div>
                      <h4 className="text-xl font-bold text-white mb-3 group-hover:text-violet-100 transition-colors">{intent.title}</h4>
                      <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">{intent.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Intent-Specific Questions */}
            {currentStep === 6 && selectedIntent && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-violet-500/25">
                    {selectedIntent.icon}
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">{selectedIntent.title}</h3>
                  <p className="text-slate-400 text-lg">Help us understand your specific situation better</p>
                </div>

                <div className="space-y-8">
                  {selectedIntent.questions.map((question, index) => (
                    <div key={index} className="bg-slate-700/20 rounded-2xl p-6 border border-slate-600/50">
                      <label className="block text-lg font-medium text-slate-300 mb-4">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-violet-500 text-white rounded-full text-sm font-bold mr-3">
                          {index + 1}
                        </span>
                        {question}
                      </label>
                      <textarea
                        value={profileData.intentAnswers[`q${index}`] || ''}
                        onChange={(e) => setProfileData(prev => ({
                          ...prev,
                          intentAnswers: {
                            ...prev.intentAnswers,
                            [`q${index}`]: e.target.value
                          }
                        }))}
                        placeholder="Share your thoughts in detail..."
                        rows={4}
                        className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none hover:border-slate-500 transition-all"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 7: Additional Information (Optional) */}
            {currentStep === 7 && (
              <div className="space-y-8">
                <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/25">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-3">Additional Details</h3>
                  <p className="text-slate-400 text-lg">Optional information to enhance your profile</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-lg font-medium text-slate-300 mb-4">Preferred Work Environment</label>
                    <select
                      value={profileData.preferredWorkEnvironment}
                      onChange={(e) => setProfileData(prev => ({ ...prev, preferredWorkEnvironment: e.target.value as any }))}
                      className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    >
                      <option value="">Select preference</option>
                      <option value="remote">Remote Only</option>
                      <option value="hybrid">Hybrid (Remote + Office)</option>
                      <option value="onsite">On-site Only</option>
                      <option value="flexible">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-slate-300 mb-4">Availability</label>
                    <select
                      value={profileData.availability}
                      onChange={(e) => setProfileData(prev => ({ ...prev, availability: e.target.value as any }))}
                      className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                    >
                      <option value="full_time">Full-time</option>
                      <option value="part_time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="consulting">Consulting</option>
                    </select>
                  </div>
                </div>

                <Input
                  label="Portfolio/Website URL"
                  value={profileData.portfolioUrl}
                  onChange={(e) => setProfileData(prev => ({ ...prev, portfolioUrl: e.target.value }))}
                  placeholder="https://yourportfolio.com"
                  theme="dark"
                />

                <Input
                  label="LinkedIn Profile URL"
                  value={profileData.linkedinUrl}
                  onChange={(e) => setProfileData(prev => ({ ...prev, linkedinUrl: e.target.value }))}
                  placeholder="https://linkedin.com/in/yourprofile"
                  theme="dark"
                />

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="relocation"
                    checked={profileData.relocationWillingness}
                    onChange={(e) => setProfileData(prev => ({ ...prev, relocationWillingness: e.target.checked }))}
                    className="w-5 h-5 bg-slate-700 border-slate-600 rounded focus:ring-violet-500 focus:ring-2"
                  />
                  <label htmlFor="relocation" className="text-white cursor-pointer">
                    I'm open to relocating for the right opportunity
                  </label>
                </div>
              </div>
            )}

            {/* Enhanced Navigation */}
            <div className="flex justify-between items-center pt-10 mt-10 border-t border-slate-700/50">
              <Button
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                size="lg"
                className="border-slate-600 text-slate-300 hover:text-white hover:border-slate-500 px-8"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </Button>

              <div className="text-center">
                <div className="text-sm text-slate-500 mb-2">Step Progress</div>
                <div className="flex space-x-2">
                  {Array.from({ length: 7 }, (_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full transition-all ${
                        i < currentStep ? 'bg-violet-500' : i === currentStep - 1 ? 'bg-violet-400' : 'bg-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {currentStep < 7 ? (
                <Button
                  onClick={nextStep}
                  disabled={!isStepValid()}
                  size="lg"
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-xl hover:shadow-violet-500/25 px-8 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next Step
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Button>
              ) : (
                <Button
                  onClick={saveProfile}
                  disabled={!isStepValid() || saving}
                  size="lg"
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-xl hover:shadow-green-500/25 px-8 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <div className="flex items-center">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                      Saving Profile...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Complete Profile
                    </div>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}