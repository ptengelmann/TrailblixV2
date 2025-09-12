// src/components/learning/InteractiveLearningPath.tsx
import React, { useState, useEffect } from 'react'
import { Button } from '../ui/Button'
import { supabase } from '@/lib/supabase'

interface LearningStep {
  id: string
  title: string
  description: string
  type: 'course' | 'certification' | 'project' | 'reading' | 'practice'
  duration: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  resources: Array<{
    title: string
    url: string
    type: 'video' | 'article' | 'course' | 'book' | 'tool'
  }>
  prerequisites?: string[]
  skills: string[]
  completed: boolean
  progress: number
}

interface LearningPathProps {
  userId: string
  intent: 'current_role' | 'career_change' | 'next_level' | 'skill_development'
  targetSkills: string[]
}

export function InteractiveLearningPath({ userId, intent, targetSkills }: LearningPathProps) {
  const [learningPath, setLearningPath] = useState<LearningStep[]>([])
  const [selectedStep, setSelectedStep] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    generateLearningPath()
  }, [intent, targetSkills])

  const generateLearningPath = async () => {
    setLoading(true)
    try {
      // This would call your AI API to generate a personalized learning path
      const mockPath: LearningStep[] = [
        {
          id: '1',
          title: 'Data Analysis Fundamentals',
          description: 'Master the core concepts of data analysis including statistics, visualization, and interpretation.',
          type: 'course',
          duration: '4-6 weeks',
          difficulty: 'beginner',
          resources: [
            {
              title: 'Introduction to Data Analysis',
              url: 'https://coursera.org/data-analysis',
              type: 'course'
            },
            {
              title: 'Python for Data Analysis',
              url: 'https://python-data-analysis.com',
              type: 'book'
            }
          ],
          skills: ['Python', 'Statistics', 'Data Visualization'],
          completed: false,
          progress: 0
        },
        {
          id: '2',
          title: 'Advanced Excel & SQL',
          description: 'Develop advanced spreadsheet skills and learn SQL for database querying.',
          type: 'course',
          duration: '3-4 weeks',
          difficulty: 'intermediate',
          resources: [
            {
              title: 'Advanced Excel Techniques',
              url: 'https://excel-advanced.com',
              type: 'course'
            },
            {
              title: 'SQL Fundamentals',
              url: 'https://sql-tutorial.com',
              type: 'course'
            }
          ],
          skills: ['Excel', 'SQL', 'Database Management'],
          completed: false,
          progress: 0
        },
        {
          id: '3',
          title: 'Build a Portfolio Project',
          description: 'Create a comprehensive data analysis project to showcase your skills.',
          type: 'project',
          duration: '2-3 weeks',
          difficulty: 'intermediate',
          resources: [
            {
              title: 'Project Ideas & Templates',
              url: 'https://github.com/projects',
              type: 'tool'
            }
          ],
          prerequisites: ['1', '2'],
          skills: ['Portfolio Development', 'GitHub', 'Presentation'],
          completed: false,
          progress: 0
        }
      ]
      
      setLearningPath(mockPath)
    } catch (error) {
      console.error('Failed to generate learning path:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateProgress = async (stepId: string, progress: number) => {
    try {
      // Update progress in database
      await supabase
        .from('learning_progress')
        .upsert({
          user_id: userId,
          step_id: stepId,
          progress: progress,
          updated_at: new Date().toISOString()
        })

      // Update local state
      setLearningPath(prev => 
        prev.map(step => 
          step.id === stepId 
            ? { ...step, progress, completed: progress >= 100 }
            : step
        )
      )
    } catch (error) {
      console.error('Failed to update progress:', error)
    }
  }

  const selectedStepData = learningPath.find(step => step.id === selectedStep)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-slate-400">Generating your personalized learning path...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Your Learning Journey</h2>
        <p className="text-slate-400">
          Personalized path based on your {intent.replace('_', ' ')} goals
        </p>
      </div>

      {/* Progress Overview */}
      <div className="bg-slate-800/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-white">Overall Progress</h3>
          <div className="text-violet-400 font-semibold">
            {Math.round(learningPath.reduce((acc, step) => acc + step.progress, 0) / learningPath.length)}%
          </div>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-violet-500 to-indigo-600 h-3 rounded-full transition-all duration-1000"
            style={{ 
              width: `${learningPath.reduce((acc, step) => acc + step.progress, 0) / learningPath.length}%` 
            }}
          />
        </div>
        <div className="flex justify-between text-sm text-slate-400 mt-2">
          <span>{learningPath.filter(s => s.completed).length} completed</span>
          <span>{learningPath.length - learningPath.filter(s => s.completed).length} remaining</span>
        </div>
      </div>

      {/* Learning Steps */}
      <div className="grid gap-6">
        {learningPath.map((step, index) => {
          const canStart = !step.prerequisites || 
            step.prerequisites.every(prereq => 
              learningPath.find(s => s.id === prereq)?.completed
            )

          return (
            <div 
              key={step.id}
              className={`bg-slate-800/60 backdrop-blur-sm rounded-2xl p-6 border transition-all ${
                step.completed 
                  ? 'border-green-500/30 bg-green-500/5'
                  : canStart
                    ? 'border-slate-700/50 hover:border-violet-500/30 cursor-pointer'
                    : 'border-slate-700/30 opacity-60'
              }`}
              onClick={() => canStart && setSelectedStep(step.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  {/* Step Number/Status */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                    step.completed
                      ? 'bg-green-500 text-white'
                      : canStart
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-600 text-slate-400'
                  }`}>
                    {step.completed ? (
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        step.type === 'course' ? 'bg-blue-500/20 text-blue-400' :
                        step.type === 'certification' ? 'bg-purple-500/20 text-purple-400' :
                        step.type === 'project' ? 'bg-green-500/20 text-green-400' :
                        'bg-slate-500/20 text-slate-400'
                      }`}>
                        {step.type.charAt(0).toUpperCase() + step.type.slice(1)}
                      </div>
                    </div>
                    
                    <p className="text-slate-400 mb-4">{step.description}</p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {step.skills.map((skill, i) => (
                        <div key={i} className="px-3 py-1 bg-violet-500/20 border border-violet-500/30 rounded-full text-violet-300 text-sm">
                          {skill}
                        </div>
                      ))}
                    </div>

                    {/* Progress Bar */}
                    {step.progress > 0 && (
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-400">Progress</span>
                          <span className="text-violet-400">{step.progress}%</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-violet-500 to-indigo-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${step.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Meta Info */}
                    <div className="flex items-center text-sm text-slate-500 space-x-4">
                      <span>⏱️ {step.duration}</span>
                      <span>📊 {step.difficulty}</span>
                      <span>📚 {step.resources.length} resources</span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="ml-4">
                  {step.completed ? (
                    <Button variant="outline" size="sm" className="border-green-500/50 text-green-400">
                      Completed
                    </Button>
                  ) : canStart ? (
                    <Button 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedStep(step.id)
                      }}
                      className="bg-violet-600 hover:bg-violet-700"
                    >
                      {step.progress > 0 ? 'Continue' : 'Start'}
                    </Button>
                  ) : (
                    <Button variant="ghost" size="sm" disabled className="text-slate-500">
                      Locked
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Detailed Step View Modal */}
      {selectedStep && selectedStepData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">{selectedStepData.title}</h3>
                <p className="text-slate-400">{selectedStepData.description}</p>
              </div>
              <button 
                onClick={() => setSelectedStep(null)}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Progress Slider */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-slate-300 mb-3">
                Update your progress: {selectedStepData.progress}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={selectedStepData.progress}
                onChange={(e) => updateProgress(selectedStepData.id, parseInt(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>

            {/* Resources */}
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-white mb-4">Resources</h4>
              <div className="space-y-3">
                {selectedStepData.resources.map((resource, i) => (
                  <a
                    key={i}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-4 bg-slate-800/60 rounded-xl hover:bg-slate-800/80 transition-colors group"
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-4 ${
                      resource.type === 'video' ? 'bg-red-500/20 text-red-400' :
                      resource.type === 'course' ? 'bg-blue-500/20 text-blue-400' :
                      resource.type === 'book' ? 'bg-green-500/20 text-green-400' :
                      'bg-purple-500/20 text-purple-400'
                    }`}>
                      {resource.type === 'video' && '🎥'}
                      {resource.type === 'course' && '📚'}
                      {resource.type === 'book' && '📖'}
                      {resource.type === 'tool' && '🔧'}
                      {resource.type === 'article' && '📄'}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-white group-hover:text-violet-300 transition-colors">
                        {resource.title}
                      </div>
                      <div className="text-sm text-slate-400 capitalize">{resource.type}</div>
                    </div>
                    <svg className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <Button 
                onClick={() => updateProgress(selectedStepData.id, 100)}
                disabled={selectedStepData.progress >= 100}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                Mark as Complete
              </Button>
              <Button 
                variant="outline"
                onClick={() => setSelectedStep(null)}
                className="border-slate-600 text-slate-300 hover:text-white hover:border-slate-500"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}