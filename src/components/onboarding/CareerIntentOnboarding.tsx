// src/components/onboarding/CareerIntentOnboarding.tsx
import React, { useState } from 'react'
import { Button } from '../ui/Button'

interface CareerIntent {
  type: 'current_role' | 'career_change' | 'next_level' | 'skill_development'
  title: string
  description: string
  icon: React.ReactElement
  questions: string[]
}

interface OnboardingProps {
  onComplete: (intent: string, answers: Record<string, string>) => void
}

export function CareerIntentOnboarding({ onComplete }: OnboardingProps) {
  const [selectedIntent, setSelectedIntent] = useState<string | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})

  const intents: CareerIntent[] = [
    {
      type: 'current_role',
      title: 'Excel in My Current Role',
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
      type: 'career_change',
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
      type: 'next_level',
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
      type: 'skill_development',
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
    }
  ]

  const currentIntentData = intents.find(i => i.type === selectedIntent)

  const handleAnswerSubmit = (answer: string) => {
    if (currentIntentData) {
      const questionKey = `q${currentQuestion}`
      const newAnswers = { ...answers, [questionKey]: answer }
      setAnswers(newAnswers)

      if (currentQuestion < currentIntentData.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
      } else {
        onComplete(selectedIntent!, newAnswers)
      }
    }
  }

  if (!selectedIntent) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            What's Your Career Goal?
          </h2>
          <p className="text-xl text-slate-400">
            Help us understand what you want to achieve so we can provide the most relevant guidance
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {intents.map((intent) => (
            <button
              key={intent.type}
              onClick={() => setSelectedIntent(intent.type)}
              className="p-8 bg-slate-800/60 border border-slate-700/50 rounded-3xl hover:border-violet-500/50 hover:bg-slate-800/80 transition-all text-left group"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                {intent.icon}
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">{intent.title}</h3>
              <p className="text-slate-400 leading-relaxed">{intent.description}</p>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="mb-8">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center text-white">
            {currentIntentData?.icon}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{currentIntentData?.title}</h2>
            <p className="text-slate-400">Question {currentQuestion + 1} of {currentIntentData?.questions.length}</p>
          </div>
        </div>

        <div className="w-full bg-slate-700 rounded-full h-2 mb-8">
          <div 
            className="bg-gradient-to-r from-violet-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${((currentQuestion + 1) / (currentIntentData?.questions.length || 1)) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-slate-800/60 border border-slate-700/50 rounded-3xl p-8">
        <h3 className="text-2xl font-semibold text-white mb-8">
          {currentIntentData?.questions[currentQuestion]}
        </h3>

        <div className="space-y-4">
          <textarea
            placeholder="Share your thoughts in detail..."
            className="w-full h-32 px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.metaKey) {
                const answer = (e.target as HTMLTextAreaElement).value
                if (answer.trim()) {
                  handleAnswerSubmit(answer.trim())
                }
              }
            }}
          />
          <div className="flex justify-between items-center">
            <div className="text-sm text-slate-500">
              Press Cmd+Enter to continue
            </div>
            <Button
              onClick={() => {
                const textarea = document.querySelector('textarea') as HTMLTextAreaElement
                const answer = textarea?.value || ''
                if (answer.trim()) {
                  handleAnswerSubmit(answer.trim())
                }
              }}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
            >
              {currentQuestion < (currentIntentData?.questions.length || 1) - 1 ? 'Next Question' : 'Complete Setup'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}