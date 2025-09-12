import Head from 'next/head'
import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/router'
import { ai } from '@/lib/ai'

interface Question {
  id: string
  question: string
  options: string[]
  category: string
  weight?: number
}

interface AssessmentState {
  questions: Question[]
  currentQuestion: number
  answers: Record<string, string>
  isComplete: boolean
  results: any
}

// Assessment Progress Component
function AssessmentProgress({ current, total, type }: { current: number, total: number, type: string }) {
  const percentage = Math.round(((current + 1) / total) * 100)
  
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-3xl font-bold text-white">
            {ASSESSMENT_TYPES[type as keyof typeof ASSESSMENT_TYPES].title}
          </h3>
          <p className="text-slate-400 mt-1">
            Discovering your {type === 'personality' ? 'work style' : type === 'skills' ? 'capabilities' : type === 'values' ? 'priorities' : 'interests'}
          </p>
        </div>
        <div className="text-right">
          <div className="text-slate-400 text-sm">Question</div>
          <div className="text-2xl font-bold text-violet-400">{current + 1}</div>
          <div className="text-slate-500 text-sm">of {total}</div>
        </div>
      </div>
      
      <div className="relative">
        <div className="w-full bg-slate-800 rounded-full h-3 mb-4 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-violet-500 to-indigo-600 h-3 rounded-full transition-all duration-500 ease-out shadow-lg"
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        <div className="flex justify-between text-xs text-slate-500">
          <span>Start</span>
          <span className="text-violet-400 font-medium">{percentage}% Complete</span>
          <span>Finish</span>
        </div>
      </div>
    </div>
  )
}

// Enhanced Results Component
function AssessmentResults({ results, type, onReset, onViewRecommendations }: {
  results: any
  type: string
  onReset: () => void
  onViewRecommendations: () => void
}) {
  const typeConfig = ASSESSMENT_TYPES[type as keyof typeof ASSESSMENT_TYPES]
  
  const getInsightText = (category: string, score: number) => {
    const percentage = Math.round((score / 4) * 100)
    
    if (type === 'personality') {
      const insights = {
        leadership: percentage > 70 ? 'You tend to take charge and guide others' : percentage > 40 ? 'You balance leading and following' : 'You prefer collaborative approaches',
        workstyle: percentage > 70 ? 'You thrive in structured environments' : percentage > 40 ? 'You adapt well to various work settings' : 'You prefer flexible, autonomous work',
        teamwork: percentage > 70 ? 'You excel in team collaboration' : percentage > 40 ? 'You work well both alone and with others' : 'You perform best with independent work'
      }
      return insights[category as keyof typeof insights] || 'Strong preference in this area'
    }
    
    return percentage > 70 ? 'Highly developed' : percentage > 40 ? 'Moderately developed' : 'Area for growth'
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <div className={`w-24 h-24 bg-gradient-to-br ${typeConfig.gradient} rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl`}>
          <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        
        <h3 className="text-4xl font-bold text-white mb-4">Assessment Complete!</h3>
        <p className="text-xl text-slate-400 mb-8">
          Your {typeConfig.title.toLowerCase()} results have been analyzed and saved.
        </p>
      </div>

      {results && (
        <div className="grid gap-6 mb-12">
          {Object.entries(results.scores).map(([category, score]) => {
            const percentage = Math.round((score as number / 4) * 100)
            const insight = getInsightText(category, score as number)
            
            return (
              <div key={category} className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-white capitalize mb-2">
                      {category.replace(/([A-Z])/g, ' $1').trim()}
                    </h4>
                    <p className="text-slate-400 text-sm">{insight}</p>
                  </div>
                  <div className="text-right ml-6">
                    <div className="text-3xl font-bold text-violet-400">{percentage}%</div>
                    <div className="text-sm text-slate-500">Score</div>
                  </div>
                </div>
                
                <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">
                  <div 
                    className={`bg-gradient-to-r ${typeConfig.gradient} h-4 rounded-full transition-all duration-1000 ease-out shadow-lg`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="text-center">
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={onReset}
            className={`bg-gradient-to-r ${typeConfig.gradient} hover:shadow-xl hover:shadow-violet-500/25 text-lg px-8 py-4`}
          >
            Take Another Assessment
          </Button>
          <Button 
            variant="outline" 
            onClick={onViewRecommendations}
            className="border-violet-500/50 text-violet-400 hover:text-white hover:border-violet-500 hover:bg-violet-600/20 text-lg px-8 py-4"
          >
            View Career Recommendations
          </Button>
        </div>
        
        <div className="mt-8 p-4 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-2xl">
          <p className="text-violet-300 text-sm">
            💡 <strong>Next Step:</strong> Complete all 4 assessments for the most accurate career recommendations
          </p>
        </div>
      </div>
    </div>
  )
}

const ASSESSMENT_TYPES = {
  personality: {
    title: 'Personality Assessment',
    description: 'Discover your work style, leadership tendencies, and team dynamics preferences',
    icon: (
      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    gradient: 'from-purple-500 to-indigo-600',
    bgGradient: 'from-purple-500/10 to-indigo-600/10',
    estimatedTime: '8-10 minutes'
  },
  skills: {
    title: 'Skills Assessment',
    description: 'Evaluate your technical abilities, soft skills, and areas for development',
    icon: (
      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    gradient: 'from-blue-500 to-cyan-600',
    bgGradient: 'from-blue-500/10 to-cyan-600/10',
    estimatedTime: '12-15 minutes'
  },
  values: {
    title: 'Work Values Assessment',
    description: 'Identify what matters most to you: purpose, compensation, flexibility, or growth',
    icon: (
      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    gradient: 'from-green-500 to-emerald-600',
    bgGradient: 'from-green-500/10 to-emerald-600/10',
    estimatedTime: '6-8 minutes'
  },
  interests: {
    title: 'Career Interests',
    description: 'Explore industries, roles, and work environments that align with your passions',
    icon: (
      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    gradient: 'from-orange-500 to-red-600',
    bgGradient: 'from-orange-500/10 to-red-600/10',
    estimatedTime: '10-12 minutes'
  }
}

export default function Assessment() {
  const { user } = useAuth()
  const router = useRouter()
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [assessment, setAssessment] = useState<AssessmentState>({
    questions: [],
    currentQuestion: 0,
    answers: {},
    isComplete: false,
    results: null
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [completedAssessments, setCompletedAssessments] = useState<string[]>([])

  useEffect(() => {
    if (user) {
      loadCompletedAssessments()
    }
  }, [user])

  const loadCompletedAssessments = async () => {
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('assessment_type')
        .eq('user_id', user!.id)
        .not('completed_at', 'is', null)

      if (data && !error) {
        setCompletedAssessments(data.map(a => a.assessment_type))
      }
    } catch (err) {
      console.error('Error loading completed assessments:', err)
    }
  }

  const startAssessment = async (type: string) => {
    try {
      setLoading(true)
      setSelectedType(type)

      const questions = await ai.generateAssessmentQuestions(type as any)
      
      setAssessment({
        questions: questions.map((q: any, index: number) => ({
          id: `${type}_${index}`,
          question: q.question,
          options: q.options || q.choices || ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'],
          category: q.category || q.skill_category || q.value_category || q.interest_area || type,
          weight: q.weight || 1
        })),
        currentQuestion: 0,
        answers: {},
        isComplete: false,
        results: null
      })
    } catch (error) {
      console.error('Error generating assessment:', error)
      alert('Failed to generate assessment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const answerQuestion = useCallback((answer: string) => {
    const currentQ = assessment.questions[assessment.currentQuestion]
    const newAnswers = {
      ...assessment.answers,
      [currentQ.id]: answer
    }

    setAssessment(prev => ({
      ...prev,
      answers: newAnswers
    }))

    if (assessment.currentQuestion < assessment.questions.length - 1) {
      setTimeout(() => {
        setAssessment(prev => ({
          ...prev,
          currentQuestion: prev.currentQuestion + 1
        }))
      }, 200) // Small delay for better UX
    } else {
      completeAssessment(newAnswers)
    }
  }, [assessment])

  const completeAssessment = async (answers: Record<string, string>) => {
    try {
      setSaving(true)

      const results = calculateResults(answers)

      const { error } = await supabase
        .from('assessments')
        .insert([{
          user_id: user!.id,
          assessment_type: selectedType,
          questions: assessment.questions,
          responses: Object.entries(answers).map(([questionId, answer]) => ({
            questionId,
            answer
          })),
          results,
          completed_at: new Date().toISOString()
        }])

      if (error) throw error

      setAssessment(prev => ({
        ...prev,
        isComplete: true,
        results
      }))

      setCompletedAssessments(prev => [...prev, selectedType!])

    } catch (error) {
      console.error('Error saving assessment:', error)
      alert('Failed to save assessment results')
    } finally {
      setSaving(false)
    }
  }

  const calculateResults = (answers: Record<string, string>) => {
    const categories: Record<string, string[]> = {}
    
    assessment.questions.forEach(q => {
      if (!categories[q.category]) {
        categories[q.category] = []
      }
      if (answers[q.id]) {
        categories[q.category].push(answers[q.id])
      }
    })

    const scores: Record<string, number> = {}
    Object.entries(categories).forEach(([category, categoryAnswers]) => {
      const total = categoryAnswers.reduce((sum, answer) => {
        const score = typeof answer === 'string' ? 
          ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'].indexOf(answer) : 
          parseInt(answer) || 0
        return sum + score
      }, 0)
      scores[category] = categoryAnswers.length > 0 ? total / categoryAnswers.length : 0
    })

    return {
      type: selectedType,
      scores,
      timestamp: new Date().toISOString(),
      totalQuestions: assessment.questions.length,
      completionRate: 100
    }
  }

  const resetAssessment = () => {
    setSelectedType(null)
    setAssessment({
      questions: [],
      currentQuestion: 0,
      answers: {},
      isComplete: false,
      results: null
    })
  }

  const goBack = () => {
    if (assessment.currentQuestion > 0) {
      setAssessment(prev => ({
        ...prev,
        currentQuestion: prev.currentQuestion - 1
      }))
    }
  }

  return (
    <ProtectedRoute>
      <Head>
        <title>Career Assessment - Traiblix</title>
        <meta name="description" content="Discover your strengths and career preferences" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        {/* Navigation */}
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
                className="text-slate-300 hover:text-white hover:bg-slate-800 group transition-all"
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
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-12">
          {!selectedType ? (
            /* Assessment Selection */
            <div>
              <div className="text-center mb-16">
                <div className="inline-flex items-center px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium mb-6">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  AI-Powered Career Assessments
                </div>
                <h2 className="text-5xl font-bold text-white mb-6">Discover Your Career DNA</h2>
                <p className="text-xl text-slate-400 max-w-4xl mx-auto leading-relaxed">
                  Take our comprehensive AI-powered assessments to unlock deep insights into your professional identity, 
                  strengths, and ideal career paths.
                </p>
                
                <div className="mt-8 flex items-center justify-center space-x-8 text-sm text-slate-500">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Science-backed questions
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Personalized insights
                  </div>
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Career recommendations
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {Object.entries(ASSESSMENT_TYPES).map(([type, config]) => {
                  const isCompleted = completedAssessments.includes(type)
                  return (
                    <div 
                      key={type}
                      className={`group relative p-8 rounded-3xl border transition-all duration-500 hover:-translate-y-2 ${
                        isCompleted 
                          ? 'bg-slate-800/60 border-green-500/30 shadow-2xl shadow-green-500/10'
                          : 'bg-slate-800/40 border-slate-700/50 hover:bg-slate-800/60 hover:border-slate-600/50 hover:shadow-2xl'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-6">
                        <div className={`w-16 h-16 bg-gradient-to-br ${config.gradient} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                          {config.icon}
                        </div>
                        <div className="text-right">
                          {isCompleted ? (
                            <div className="flex items-center text-green-400 text-sm font-medium">
                              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                              Completed
                            </div>
                          ) : (
                            <div className="text-slate-500 text-sm">
                              <div className="flex items-center">
                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {config.estimatedTime}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <h3 className="text-2xl font-bold text-white mb-3">{config.title}</h3>
                      <p className="text-slate-400 mb-8 leading-relaxed text-lg">{config.description}</p>
                      
                      <Button 
                        onClick={() => startAssessment(type)}
                        disabled={loading}
                        className={`w-full text-lg py-3 ${
                          isCompleted 
                            ? 'border-green-500/50 text-green-400 hover:text-white hover:border-green-500 hover:bg-green-600/20' 
                            : `bg-gradient-to-r ${config.gradient} hover:shadow-xl hover:shadow-violet-500/25`
                        }`}
                        variant={isCompleted ? "outline" : "primary"}
                      >
                        {loading ? (
                          <div className="flex items-center justify-center">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                            Generating Questions...
                          </div>
                        ) : (
                          isCompleted ? 'Retake Assessment' : 'Start Assessment'
                        )}
                      </Button>
                    </div>
                  )
                })}
              </div>

              {/* Progress Overview */}
              {completedAssessments.length > 0 && (
                <div className="mt-12 p-8 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-3xl">
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-white mb-4">Your Assessment Progress</h3>
                    <div className="flex justify-center items-center space-x-8">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-violet-400">{completedAssessments.length}</div>
                        <div className="text-slate-400">Completed</div>
                      </div>
                      <div className="w-px h-16 bg-slate-600"></div>
                      <div className="text-center">
                        <div className="text-4xl font-bold text-slate-400">{4 - completedAssessments.length}</div>
                        <div className="text-slate-400">Remaining</div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <div className="w-full bg-slate-700 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-violet-500 to-indigo-600 h-3 rounded-full transition-all duration-1000"
                          style={{ width: `${(completedAssessments.length / 4) * 100}%` }}
                        />
                      </div>
                      <p className="text-violet-300 text-sm mt-3">
                        {completedAssessments.length === 4 ? 
                          '🎉 All assessments complete! Ready for AI career recommendations.' :
                          `Complete ${4 - completedAssessments.length} more assessment${4 - completedAssessments.length > 1 ? 's' : ''} for the most accurate recommendations.`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : assessment.isComplete ? (
            /* Results */
            <AssessmentResults
              results={assessment.results}
              type={selectedType}
              onReset={resetAssessment}
              onViewRecommendations={() => router.push('/recommendations')}
            />
          ) : (
            /* Assessment Questions */
            <div className="max-w-4xl mx-auto">
              <AssessmentProgress 
                current={assessment.currentQuestion}
                total={assessment.questions.length}
                type={selectedType}
              />

              {/* Question Card */}
              {assessment.questions.length > 0 && (
                <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-12 border border-slate-700/50 mb-8 group hover:border-slate-600/50 transition-all">
                  <div className="text-center mb-12">
                    <div className="inline-block p-3 bg-violet-500/10 rounded-2xl mb-6">
                      <svg className="w-8 h-8 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h4 className="text-2xl font-semibold text-white mb-4 leading-relaxed max-w-3xl mx-auto">
                      {assessment.questions[assessment.currentQuestion]?.question}
                    </h4>
                  </div>

                  <div className="space-y-4">
                    {assessment.questions[assessment.currentQuestion]?.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => answerQuestion(option)}
                        disabled={saving}
                        className="w-full p-6 text-left border-2 border-slate-600 rounded-2xl hover:border-violet-500 hover:bg-violet-500/10 transition-all duration-300 disabled:opacity-50 group transform hover:scale-[1.02]"
                      >
                        <div className="flex items-center">
                          <div className="w-6 h-6 border-2 border-slate-500 rounded-full mr-4 group-hover:border-violet-400 transition-colors flex items-center justify-center">
                            <div className="w-2 h-2 bg-transparent group-hover:bg-violet-400 rounded-full transition-all"></div>
                          </div>
                          <span className="text-white group-hover:text-violet-300 transition-colors text-lg">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Navigation */}
                  <div className="flex justify-between pt-12 mt-12 border-t border-slate-700">
                    <Button
                      variant="outline"
                      onClick={goBack}
                      disabled={assessment.currentQuestion === 0 || saving}
                      className="border-slate-600 text-slate-300 hover:text-white hover:border-slate-500 px-8 py-3"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Previous
                    </Button>

                    <Button 
                      variant="ghost" 
                      onClick={resetAssessment} 
                      disabled={saving}
                      className="text-slate-400 hover:text-white hover:bg-slate-700 px-8 py-3"
                    >
                      Exit Assessment
                    </Button>
                  </div>
                </div>
              )}

              {saving && (
                <div className="text-center">
                  <div className="inline-flex items-center px-8 py-4 bg-violet-500/10 border border-violet-500/20 rounded-2xl text-violet-400 font-medium backdrop-blur-sm">
                    <div className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin mr-4"></div>
                    Analyzing your responses and generating insights...
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  )
}