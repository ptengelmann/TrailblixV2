import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { AuthModal } from '@/components/auth/AuthModal'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Button } from '@/components/ui/Button'

export default function Home() {
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const { user } = useAuth()
  const [mockupStep, setMockupStep] = useState(0)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [autoPlay, setAutoPlay] = useState(false)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Auto-play functionality
  useEffect(() => {
    if (autoPlay) {
      const interval = setInterval(() => {
        setMockupStep(prev => (prev + 1) % mockupSteps.length)
      }, 3000)
      return () => clearInterval(interval)
    }
  }, [autoPlay])

  // Enhanced interactive mockup steps
  const mockupSteps = [
    {
      id: "profile",
      title: "Smart Profile Creation",
      subtitle: "AI-guided career profiling in minutes",
      progress: 75,
      component: (
        <div className="space-y-6 p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h4 className="text-lg font-bold text-white">Career Profile</h4>
                <p className="text-sm text-slate-400">Step 3 of 7</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-violet-400 font-medium">75% Complete</div>
              <div className="w-24 bg-slate-700 rounded-full h-2 mt-1">
                <div className="bg-gradient-to-r from-violet-500 to-indigo-600 h-2 rounded-full w-3/4 transition-all duration-500"></div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="group">
              <label className="block text-sm font-medium text-slate-300 mb-2">Current Role & Experience</label>
              <div className="relative">
                <input 
                  type="text" 
                  value="Senior Marketing Manager • 5+ years"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all group-hover:border-slate-500/70"
                  readOnly
                />
                <div className="absolute right-3 top-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Industry Focus</label>
                <div className="relative">
                  <select className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-xl text-white appearance-none focus:outline-none focus:ring-2 focus:ring-violet-500/50">
                    <option>Technology & SaaS</option>
                  </select>
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Target Salary</label>
                <input 
                  type="text" 
                  value="$120k - $160k"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600/50 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  readOnly
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-3">Core Skills & Expertise</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { skill: "Digital Marketing", level: "expert" },
                  { skill: "Growth Strategy", level: "advanced" },
                  { skill: "Team Leadership", level: "intermediate" },
                  { skill: "Data Analytics", level: "intermediate" },
                  { skill: "Product Marketing", level: "advanced" }
                ].map((item, i) => (
                  <div key={i} className={`px-3 py-2 rounded-xl text-sm font-medium border transition-all hover:scale-105 ${
                    item.level === 'expert' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' :
                    item.level === 'advanced' ? 'bg-violet-500/20 border-violet-500/40 text-violet-300' :
                    'bg-blue-500/20 border-blue-500/40 text-blue-300'
                  }`}>
                    {item.skill}
                    <span className="ml-1 text-xs opacity-75">({item.level})</span>
                  </div>
                ))}
                <button className="px-3 py-2 border-2 border-dashed border-slate-600 rounded-xl text-slate-400 text-sm font-medium hover:border-violet-500/50 hover:text-violet-400 transition-all">
                  + Add Skill
                </button>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "assessment",
      title: "AI Career Assessment",
      subtitle: "Advanced personality & skills analysis",
      progress: 100,
      component: (
        <div className="p-8 space-y-6">
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <div className="w-20 h-20 bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl shadow-violet-500/25">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Assessment Complete</h4>
            <p className="text-violet-400 text-sm">Neural analysis of 47 personality traits</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { category: "Leadership", score: 87, color: "emerald" },
              { category: "Innovation", score: 92, color: "violet" },
              { category: "Analysis", score: 78, color: "blue" },
              { category: "Communication", score: 84, color: "indigo" }
            ].map((trait, i) => (
              <div key={i} className="bg-slate-800/40 rounded-2xl p-4 border border-slate-700/30 hover:border-slate-600/50 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-white font-medium text-sm">{trait.category}</span>
                  <span className={`text-lg font-bold ${
                    trait.color === 'emerald' ? 'text-emerald-400' :
                    trait.color === 'violet' ? 'text-violet-400' :
                    trait.color === 'blue' ? 'text-blue-400' :
                    'text-indigo-400'
                  }`}>{trait.score}%</span>
                </div>
                <div className="w-full bg-slate-700/50 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      trait.color === 'emerald' ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' :
                      trait.color === 'violet' ? 'bg-gradient-to-r from-violet-500 to-violet-600' :
                      trait.color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                      'bg-gradient-to-r from-indigo-500 to-indigo-600'
                    }`}
                    style={{ width: `${trait.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-cyan-500/10 border border-violet-500/20 rounded-2xl p-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-violet-500/20 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h5 className="text-white font-medium text-sm mb-1">Key Insight</h5>
                <p className="text-violet-300 text-sm leading-relaxed">
                  Your high innovation and leadership scores indicate exceptional potential for senior product and strategy roles in growth-stage companies.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "analysis",
      title: "AI Market Analysis",
      subtitle: "Processing 2.3M+ career trajectories",
      progress: 85,
      component: (
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin mx-auto mb-6"></div>
              <div className="absolute inset-0 w-24 h-24 border-4 border-transparent border-r-indigo-500/40 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '2s' }}></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>
            <h4 className="text-xl font-bold text-white mb-2">Neural Network Processing</h4>
            <p className="text-violet-400">Advanced career trajectory analysis</p>
          </div>

          <div className="space-y-4">
            {[
              { task: "Analyzing 2.3M career trajectories", progress: 100, status: "complete" },
              { task: "Matching skills to market demands", progress: 100, status: "complete" },
              { task: "Calculating salary benchmarks", progress: 85, status: "active" },
              { task: "Identifying growth opportunities", progress: 60, status: "active" },
              { task: "Generating personalized recommendations", progress: 20, status: "pending" }
            ].map((item, i) => (
              <div key={i} className="flex items-center space-x-4 p-3 bg-slate-800/30 rounded-xl border border-slate-700/30">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  item.status === 'complete' ? 'bg-green-500/20 border border-green-500/40' :
                  item.status === 'active' ? 'bg-violet-500/20 border border-violet-500/40' :
                  'bg-slate-600/20 border border-slate-600/40'
                }`}>
                  {item.status === 'complete' ? (
                    <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : item.status === 'active' ? (
                    <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse"></div>
                  ) : (
                    <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                  )}
                </div>
                <div className="flex-1">
                  <div className={`text-sm font-medium ${
                    item.status === 'complete' ? 'text-green-300' :
                    item.status === 'active' ? 'text-white' :
                    'text-slate-400'
                  }`}>
                    {item.task}
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-1.5 mt-2">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        item.status === 'complete' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
                        item.status === 'active' ? 'bg-gradient-to-r from-violet-500 to-indigo-600' :
                        'bg-slate-600'
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
                <div className={`text-xs font-medium ${
                  item.status === 'complete' ? 'text-green-400' :
                  item.status === 'active' ? 'text-violet-400' :
                  'text-slate-500'
                }`}>
                  {item.progress}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: "recommendations",
      title: "Smart Career Matches",
      subtitle: "AI-ranked opportunities with precision scores",
      progress: 100,
      component: (
        <div className="space-y-4 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-xl font-bold text-white">Recommendations Ready</h4>
              <p className="text-sm text-slate-400">Ranked by AI compatibility analysis</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-violet-400">8 Matches</div>
              <div className="text-xs text-slate-500">Top 3 shown</div>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { 
                role: "Senior Product Marketing Manager", 
                company: "High-growth SaaS", 
                location: "San Francisco, CA", 
                match: 96, 
                salary: "$160k - $220k",
                badge: "Perfect Fit",
                trend: "🔥 High Demand",
                color: "emerald"
              },
              { 
                role: "VP of Growth Marketing", 
                company: "Series B Startup", 
                location: "Remote", 
                match: 89, 
                salary: "$180k - $240k",
                badge: "Excellent",
                trend: "📈 Growing Fast",
                color: "blue"
              },
              { 
                role: "Director of Digital Strategy", 
                company: "Fortune 500", 
                location: "New York, NY", 
                match: 82, 
                salary: "$200k - $280k",
                badge: "Strong Match",
                trend: "💼 Stable Growth",
                color: "violet"
              }
            ].map((rec, i) => (
              <div key={i} className={`group p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
                rec.color === 'emerald' ? 'bg-gradient-to-r from-emerald-500/10 to-green-600/5 border-emerald-500/30 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10' :
                rec.color === 'blue' ? 'bg-gradient-to-r from-blue-500/10 to-cyan-600/5 border-blue-500/30 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10' :
                'bg-gradient-to-r from-violet-500/10 to-purple-600/5 border-violet-500/30 hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/10'
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h5 className="font-bold text-white text-lg group-hover:text-opacity-90 transition-all">{rec.role}</h5>
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                        rec.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-300' :
                        rec.color === 'blue' ? 'bg-blue-500/20 text-blue-300' :
                        'bg-violet-500/20 text-violet-300'
                      }`}>
                        {rec.badge}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-slate-400 mb-2">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                        {rec.company}
                      </span>
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {rec.location}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-semibold">{rec.salary}</span>
                      <span className="text-xs text-slate-500">{rec.trend}</span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className={`text-3xl font-bold mb-1 ${
                      rec.color === 'emerald' ? 'text-emerald-400' :
                      rec.color === 'blue' ? 'text-blue-400' :
                      'text-violet-400'
                    }`}>
                      {rec.match}%
                    </div>
                    <div className="text-xs text-slate-500">Match Score</div>
                  </div>
                </div>
                
                <div className="w-full bg-slate-700/30 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      rec.color === 'emerald' ? 'bg-gradient-to-r from-emerald-500 to-green-600' :
                      rec.color === 'blue' ? 'bg-gradient-to-r from-blue-500 to-cyan-600' :
                      'bg-gradient-to-r from-violet-500 to-purple-600'
                    }`}
                    style={{ width: `${rec.match}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-violet-500/20 rounded-xl flex items-center justify-center">
                  <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <span className="text-white font-medium">Generate Learning Paths</span>
              </div>
              <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "learning",
      title: "Personalized Learning Path",
      subtitle: "AI-curated roadmap to your dream role",
      progress: 30,
      component: (
        <div className="space-y-6 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-xl font-bold text-white">Learning Path: Product Marketing Leader</h4>
              <p className="text-sm text-slate-400">Customized 6-month acceleration program</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-violet-400">30% Complete</div>
              <div className="text-xs text-slate-500">2 of 6 milestones</div>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { 
                title: "Product Strategy Fundamentals", 
                type: "course", 
                status: "completed", 
                duration: "2 weeks",
                provider: "Stanford Online",
                progress: 100
              },
              { 
                title: "Advanced Marketing Analytics", 
                type: "certification", 
                status: "current", 
                duration: "3 weeks",
                provider: "Google Analytics",
                progress: 65
              },
              { 
                title: "Leadership & Team Management", 
                type: "course", 
                status: "upcoming", 
                duration: "4 weeks",
                provider: "Harvard Business",
                progress: 0
              },
              { 
                title: "Product-Led Growth Mastery", 
                type: "project", 
                status: "upcoming", 
                duration: "6 weeks",
                provider: "Real-world Application",
                progress: 0
              }
            ].map((step, i) => (
              <div key={i} className={`flex items-center space-x-4 p-4 rounded-2xl border transition-all ${
                step.status === 'completed' ? 'bg-green-500/10 border-green-500/30' :
                step.status === 'current' ? 'bg-violet-500/10 border-violet-500/30' :
                'bg-slate-800/30 border-slate-700/30'
              }`}>
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
                  step.status === 'completed' ? 'bg-green-500 text-white' :
                  step.status === 'current' ? 'bg-violet-500 text-white' :
                  'bg-slate-600 text-slate-300'
                }`}>
                  {step.status === 'completed' ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className={`font-bold ${
                      step.status === 'completed' ? 'text-green-300' :
                      step.status === 'current' ? 'text-white' :
                      'text-slate-300'
                    }`}>
                      {step.title}
                    </h5>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                        step.type === 'course' ? 'bg-blue-500/20 text-blue-300' :
                        step.type === 'certification' ? 'bg-emerald-500/20 text-emerald-300' :
                        'bg-purple-500/20 text-purple-300'
                      }`}>
                        {step.type}
                      </span>
                      <span className="text-xs text-slate-500">{step.duration}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-400">{step.provider}</span>
                    <span className={`text-sm font-medium ${
                      step.status === 'completed' ? 'text-green-400' :
                      step.status === 'current' ? 'text-violet-400' :
                      'text-slate-500'
                    }`}>
                      {step.status === 'completed' ? 'Completed' :
                       step.status === 'current' ? `${step.progress}% Complete` :
                       'Not Started'}
                    </span>
                  </div>
                  
                  {step.status !== 'upcoming' && (
                    <div className="w-full bg-slate-700/50 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          step.status === 'completed' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
                          'bg-gradient-to-r from-violet-500 to-indigo-600'
                        }`}
                        style={{ width: `${step.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-white font-medium">Estimated Completion</div>
                <div className="text-violet-300 text-sm">4-6 months to target role readiness</div>
              </div>
              <div className="text-right">
                <div className="text-violet-400 font-bold">+47%</div>
                <div className="text-xs text-slate-500">Salary Increase</div>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ]

  const journeySteps = [
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
      title: "Complete Smart Profile",
      description: "AI-guided 7-step career profiling with intent-based questioning. Our neural networks understand your unique goals and aspirations.",
      side: "left",
      stats: ["5 min setup", "7 key sections", "AI assistance"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      title: "Take Advanced Assessments",
      description: "Four comprehensive AI assessments analyze personality, skills, values, and interests. Get deep insights into your professional DNA.",
      side: "right",
      stats: ["4 assessments", "47 traits analyzed", "97% accuracy"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: "Get AI Career Intelligence",
      description: "Neural networks process 2.3M+ career trajectories against real-time market data to generate ranked opportunities with precision scores.",
      side: "left",
      stats: ["2.3M+ trajectories", "Real-time data", "Precision matching"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      title: "Follow Learning Roadmaps",
      description: "AI generates personalized step-by-step learning paths with courses, certifications, and skills to bridge your gap to target roles.",
      side: "right",
      stats: ["Custom roadmaps", "Skill gap analysis", "Progress tracking"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: "Land Your Dream Role",
      description: "With AI insights, market intelligence, and clear development plans, confidently pursue and secure your ideal career opportunity.",
      side: "left",
      stats: ["Market timing", "Salary insights", "Success tracking"]
    }
  ]

  return (
    <>
      <Head>
        <title>Traiblix - AI Career Intelligence Platform | Transform Your Professional Future</title>
        <meta name="description" content="Advanced AI career coach that analyzes 2.3M+ career paths to deliver personalized recommendations, learning roadmaps, and market intelligence for your professional growth." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
        {/* Enhanced dynamic background */}
        <div 
          className="fixed inset-0 opacity-20 pointer-events-none transition-all duration-300"
          style={{
            background: `radial-gradient(800px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(139, 92, 246, 0.15), transparent 40%)`
          }}
        />
        
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 -left-40 w-96 h-96 bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
          
          {/* Floating particles */}
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-violet-500/40 rounded-full animate-bounce" style={{ animationDelay: '1s', animationDuration: '3s' }}></div>
          <div className="absolute top-3/4 right-1/3 w-1 h-1 bg-indigo-500/60 rounded-full animate-bounce" style={{ animationDelay: '2s', animationDuration: '4s' }}></div>
          <div className="absolute top-1/2 right-1/4 w-1.5 h-1.5 bg-cyan-500/50 rounded-full animate-bounce" style={{ animationDelay: '3s', animationDuration: '5s' }}></div>
        </div>

        {/* Navigation */}
        <Navbar variant="transparent" onAuthClick={() => setAuthModalOpen(true)} />

        {/* Hero Section - Enhanced */}
        <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20">
          <div className="max-w-7xl mx-auto w-full">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left side - Enhanced Content */}
              <div className="space-y-10 lg:pr-8">
                <div className="space-y-6">
                  <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-full backdrop-blur-sm group hover:border-violet-500/40 transition-all">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
                    <span className="text-sm font-medium text-violet-300 group-hover:text-violet-200 transition-colors">AI-Powered Career Intelligence Platform</span>
                    <svg className="w-4 h-4 ml-2 text-violet-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                  
                  <h1 className="text-5xl lg:text-7xl xl:text-8xl font-bold leading-tight">
                    Your Career,
                    <span className="block bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent animate-gradient-shift bg-300% relative">
                      AI-Optimized
                      <div className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 rounded-full opacity-30"></div>
                    </span>
                  </h1>
                  
                  <p className="text-xl lg:text-2xl text-slate-400 leading-relaxed max-w-2xl">
                    Advanced neural networks analyze <span className="text-violet-400 font-semibold">2.3M+ career trajectories</span> to discover your ideal path with real-time market intelligence and personalized guidance.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    {user ? (
                      <Button 
                        size="lg" 
                        onClick={() => window.location.href = '/dashboard'}
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-lg px-8 py-4 shadow-2xl shadow-violet-500/25 transform hover:-translate-y-1 hover:shadow-violet-500/40 transition-all duration-300 group"
                      >
                        <span className="group-hover:scale-105 transition-transform">Open Dashboard</span>
                        <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                      </Button>
                    ) : (
                      <Button 
                        size="lg" 
                        onClick={() => setAuthModalOpen(true)}
                        className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-lg px-8 py-4 shadow-2xl shadow-violet-500/25 transform hover:-translate-y-1 hover:shadow-violet-500/40 transition-all duration-300 group"
                      >
                        <span className="group-hover:scale-105 transition-transform">Start Free Analysis</span>
                        <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline" 
                      size="lg"
                      onClick={() => setAutoPlay(!autoPlay)}
                      className="border-slate-600 text-slate-300 hover:text-white hover:border-violet-500/50 hover:bg-violet-500/10 px-8 py-4 group transition-all"
                    >
                      <svg className={`w-5 h-5 mr-2 transition-transform ${autoPlay ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                      </svg>
                      <span className="group-hover:scale-105 transition-transform">
                        {autoPlay ? 'Pause Demo' : 'Watch Demo'}
                      </span>
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-6 text-center">
                    {[
                      { value: "150K+", label: "Users Transformed", icon: "👥" },
                      { value: "97%", label: "AI Accuracy", icon: "🎯" },
                      { value: "Free", label: "To Start", icon: "✨" }
                    ].map((stat, i) => (
                      <div key={i} className="group cursor-default">
                        <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">{stat.icon}</div>
                        <div className="text-lg font-bold text-white group-hover:text-violet-300 transition-colors">{stat.value}</div>
                        <div className="text-sm text-slate-500">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right side - Enhanced Interactive Mockup */}
              <div className="relative lg:pl-8">
                {/* Main mockup container with enhanced design */}
                <div className="bg-slate-900/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-slate-700/50 overflow-hidden group hover:border-slate-600/50 transition-all duration-500 hover:shadow-violet-500/10">
                  {/* Enhanced mockup header */}
                  <div className="bg-slate-800/80 px-6 py-4 border-b border-slate-700/50 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex space-x-2">
                          <div className="w-3 h-3 bg-red-400 rounded-full hover:bg-red-300 transition-colors cursor-pointer"></div>
                          <div className="w-3 h-3 bg-yellow-400 rounded-full hover:bg-yellow-300 transition-colors cursor-pointer"></div>
                          <div className="w-3 h-3 bg-green-400 rounded-full hover:bg-green-300 transition-colors cursor-pointer"></div>
                        </div>
                        <div className="w-px h-4 bg-slate-600"></div>
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 bg-violet-500/20 rounded flex items-center justify-center">
                            <div className="w-2 h-2 bg-violet-500 rounded"></div>
                          </div>
                          <span className="text-xs text-slate-400 font-mono">traiblix.com</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 font-mono bg-slate-700/50 px-2 py-1 rounded">Secure</div>
                    </div>
                  </div>

                  {/* Enhanced tab navigation */}
                  <div className="bg-slate-800/60 px-6 py-3 border-b border-slate-700/30">
                    <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
                      {mockupSteps.map((step, index) => (
                        <button
                          key={step.id}
                          onClick={() => setMockupStep(index)}
                          className={`flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-xl transition-all whitespace-nowrap ${
                            index === mockupStep
                              ? 'bg-violet-500/20 text-white border border-violet-500/30 shadow-lg'
                              : 'text-slate-400 hover:text-white hover:bg-slate-700/40'
                          }`}
                        >
                          <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                            index === mockupStep ? 'bg-violet-500 text-white' : 'bg-slate-600 text-slate-300'
                          }`}>
                            {index + 1}
                          </span>
                          <span className="hidden sm:inline">{step.title.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Enhanced mockup content */}
                  <div className="h-[500px] overflow-hidden relative">
                    <div className="absolute inset-0 transition-transform duration-500 ease-in-out" style={{ transform: `translateX(-${mockupStep * 100}%)` }}>
                      <div className="flex h-full">
                        {mockupSteps.map((step, index) => (
                          <div key={step.id} className="w-full h-full flex-shrink-0">
                            {step.component}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Enhanced bottom action bar */}
                  <div className="bg-slate-800/60 px-6 py-4 border-t border-slate-700/30 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex space-x-2">
                          {mockupSteps.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setMockupStep(index)}
                              className={`w-2 h-2 rounded-full transition-all ${
                                index === mockupStep ? 'bg-violet-500 w-6' : 'bg-slate-600 hover:bg-slate-500'
                              }`}
                            />
                          ))}
                        </div>
                        <div className="w-px h-4 bg-slate-600"></div>
                        <div className="text-xs text-slate-500">
                          {mockupSteps[mockupStep].title}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => setAutoPlay(!autoPlay)}
                          className={`p-2 rounded-lg transition-all ${
                            autoPlay 
                              ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30' 
                              : 'bg-slate-700/50 text-slate-400 hover:text-white'
                          }`}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {autoPlay ? (
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                            ) : (
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                            )}
                          </svg>
                        </button>
                        <div className="text-xs text-slate-500 font-mono">
                          Step {mockupStep + 1}/{mockupSteps.length}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enhanced floating elements */}
                <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 rounded-full blur-2xl animate-pulse pointer-events-none"></div>
                <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-cyan-500/10 rounded-full blur-2xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }}></div>
                
                {/* Progress indicator */}
                <div className="absolute -right-4 top-1/2 transform -translate-y-1/2 bg-slate-900/90 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-4 shadow-xl">
                  <div className="text-center">
                    <div className="w-16 h-16 relative mb-3">
                      <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="rgb(51 65 85)"
                          strokeWidth="2"
                        />
                        <path
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="url(#gradient)"
                          strokeWidth="2"
                          strokeDasharray={`${mockupSteps[mockupStep].progress}, 100`}
                          className="transition-all duration-500"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="rgb(139 92 246)" />
                            <stop offset="100%" stopColor="rgb(99 102 241)" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{mockupSteps[mockupStep].progress}%</span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-400">Complete</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Enhanced How It Works Section */}
        <section id="how-it-works" className="py-32 px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24">
              <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-full backdrop-blur-sm mb-8">
                <span className="text-sm font-medium text-violet-300">Powered by Advanced AI</span>
              </div>
              <h2 className="text-4xl lg:text-6xl xl:text-7xl font-bold mb-8">
                How We Transform
                <span className="block bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                  Your Career Journey
                </span>
              </h2>
              <p className="text-xl lg:text-2xl text-slate-400 max-w-4xl mx-auto leading-relaxed">
                A sophisticated 5-step process powered by neural networks that turns career uncertainty into clarity and accelerated growth.
              </p>
            </div>

            <div className="space-y-32">
              {journeySteps.map((step, index) => (
                <div key={index} className={`flex items-center gap-20 ${step.side === 'right' ? 'flex-row-reverse' : ''}`}>
                  {/* Enhanced Content */}
                  <div className="flex-1 space-y-8">
                    <div className="flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-violet-500/25 group-hover:scale-110 transition-transform">
                        {step.icon}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-violet-400 uppercase tracking-wider mb-2">
                          Step {index + 1}
                        </div>
                        <div className="flex items-center space-x-2">
                          {step.stats.map((stat, i) => (
                            <span key={i} className="px-3 py-1 bg-slate-800/50 border border-slate-700/50 rounded-full text-xs text-slate-300">
                              {stat}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight">
                      {step.title}
                    </h3>
                    
                    <p className="text-xl lg:text-2xl text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Enhanced Visual */}
                  <div className="flex-1">
                    <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50 h-96 relative overflow-hidden group hover:border-slate-600/50 transition-all">
                      {/* Step-specific enhanced visuals */}
                      {index === 0 && (
                        <div className="space-y-6 w-full h-full flex flex-col justify-center">
                          <div className="space-y-4">
                            <div className="h-4 bg-gradient-to-r from-violet-500 via-indigo-500 to-transparent rounded-full w-3/4 animate-pulse"></div>
                            <div className="h-4 bg-gradient-to-r from-violet-500 via-indigo-500 to-transparent rounded-full w-1/2 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                            <div className="h-4 bg-gradient-to-r from-violet-500 via-indigo-500 to-transparent rounded-full w-2/3 animate-pulse" style={{ animationDelay: '1s' }}></div>
                          </div>
                          <div className="flex justify-between items-center pt-4">
                            <div className="flex space-x-2">
                              <div className="w-8 h-8 bg-violet-500 rounded-lg"></div>
                              <div className="w-8 h-8 bg-indigo-500 rounded-lg"></div>
                              <div className="w-8 h-8 bg-cyan-500 rounded-lg"></div>
                            </div>
                            <button className="px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl text-white font-medium shadow-lg hover:shadow-xl transition-all">
                              Save Profile
                            </button>
                          </div>
                        </div>
                      )}
                      
                     {index === 1 && (
                        <div className="text-center h-full flex flex-col justify-center">
                          <div className="relative mb-8">
                            <div className="w-24 h-24 border-4 border-violet-600/30 border-t-violet-600 rounded-full animate-spin mx-auto"></div>
                            <div className="absolute inset-0 w-24 h-24 border-4 border-transparent border-r-indigo-500/50 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse' }}></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-full flex items-center justify-center">
                                <span className="text-white font-bold">AI</span>
                              </div>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="text-violet-400 font-medium animate-pulse">Processing 2.3M career paths...</div>
                            <div className="text-indigo-400 font-medium animate-pulse" style={{ animationDelay: '0.5s' }}>Analyzing personality traits...</div>
                            <div className="text-cyan-400 font-medium animate-pulse" style={{ animationDelay: '1s' }}>Calculating market fit...</div>
                          </div>
                        </div>
                      )}
                      
                      {index === 2 && (
                        <div className="space-y-4 w-full h-full flex flex-col justify-center">
                          <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-600/10 border border-green-500/30 rounded-2xl transform hover:scale-105 transition-all">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-bold text-green-400 text-lg">Product Manager</div>
                                <div className="text-sm text-slate-400">$120k-160k • Remote</div>
                              </div>
                              <div className="text-3xl font-bold text-green-400">95%</div>
                            </div>
                          </div>
                          <div className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-600/10 border border-blue-500/30 rounded-2xl transform hover:scale-105 transition-all">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-bold text-blue-400 text-lg">Growth Lead</div>
                                <div className="text-sm text-slate-400">$100k-140k • Hybrid</div>
                              </div>
                              <div className="text-3xl font-bold text-blue-400">87%</div>
                            </div>
                          </div>
                          <div className="p-4 bg-gradient-to-r from-violet-500/20 to-purple-600/10 border border-violet-500/30 rounded-2xl transform hover:scale-105 transition-all">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-bold text-violet-400 text-lg">Strategy Director</div>
                                <div className="text-sm text-slate-400">$140k-180k • On-site</div>
                              </div>
                              <div className="text-3xl font-bold text-violet-400">81%</div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {index === 3 && (
                        <div className="space-y-4 w-full h-full flex flex-col justify-center">
                          <div className="flex items-center space-x-4 p-3 bg-slate-800/40 rounded-xl border border-green-500/30">
                            <div className="w-10 h-10 bg-green-500 rounded-2xl flex items-center justify-center">
                              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div className="flex-1">
                              <div className="text-white font-medium">Product Strategy Course</div>
                              <div className="text-sm text-green-400">Completed • 2 weeks</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 p-3 bg-slate-800/40 rounded-xl border border-violet-500/30">
                            <div className="w-10 h-10 bg-violet-500 rounded-2xl flex items-center justify-center text-white font-bold">2</div>
                            <div className="flex-1">
                              <div className="text-white font-medium">Leadership Certification</div>
                              <div className="text-sm text-violet-400">In Progress • 65% complete</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4 p-3 bg-slate-800/40 rounded-xl border border-slate-600/30">
                            <div className="w-10 h-10 bg-slate-600 rounded-2xl flex items-center justify-center text-slate-400 font-bold">3</div>
                            <div className="flex-1">
                              <div className="text-slate-300 font-medium">Data Analytics</div>
                              <div className="text-sm text-slate-500">Next • 4 weeks</div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {index === 4 && (
                        <div className="text-center h-full flex flex-col justify-center">
                          <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-green-500/25 animate-bounce">
                            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div className="space-y-2">
                            <div className="text-green-400 font-bold text-2xl">Dream Job Secured!</div>
                            <div className="text-lg text-white">Senior Product Manager</div>
                            <div className="text-emerald-400 font-semibold">+47% salary increase</div>
                            <div className="text-sm text-slate-400">6 months from start to offer</div>
                          </div>
                        </div>
                      )}

                      {/* Floating elements for each step */}
                      <div className="absolute top-4 right-4 w-3 h-3 bg-violet-500/40 rounded-full animate-ping"></div>
                      <div className="absolute bottom-4 left-4 w-2 h-2 bg-indigo-500/60 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced Stats Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-slate-900/80 to-slate-800/60 backdrop-blur-sm border-y border-slate-700/30">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              {[
                { value: "150K+", label: "Careers Transformed", description: "Professionals advanced", color: "violet" },
                { value: "97%", label: "AI Prediction Accuracy", description: "Match precision rate", color: "indigo" },
                { value: "$2.1B", label: "Total Salary Growth", description: "Collective user gains", color: "cyan" },
                { value: "4.2mo", label: "Average Success Time", description: "To target role", color: "emerald" }
              ].map((stat, i) => (
                <div key={i} className="group cursor-default hover:scale-105 transition-all duration-300">
                  <div className={`text-4xl lg:text-6xl font-bold mb-3 group-hover:scale-110 transition-transform ${
                    stat.color === 'violet' ? 'text-violet-400' :
                    stat.color === 'indigo' ? 'text-indigo-400' :
                    stat.color === 'cyan' ? 'text-cyan-400' :
                    'text-emerald-400'
                  }`}>
                    {stat.value}
                  </div>
                  <div className="text-white font-semibold text-lg mb-1">{stat.label}</div>
                  <div className="text-slate-400 text-sm">{stat.description}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced Features Showcase */}
        <section className="py-32 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-4xl lg:text-6xl font-bold mb-6">
                Sophisticated AI
                <span className="block bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  Career Intelligence
                </span>
              </h2>
              <p className="text-xl text-slate-400 max-w-3xl mx-auto">
                Advanced features that go beyond traditional career advice to deliver enterprise-level intelligence.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {[
                {
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  ),
                  title: "Neural Assessment Engine",
                  description: "4 comprehensive assessments analyze personality, skills, values, and interests using advanced psychological frameworks.",
                  features: ["47 personality traits", "Scientific validity", "Behavioral insights"],
                  color: "violet"
                },
                {
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  ),
                  title: "Market Intelligence AI",
                  description: "Real-time analysis of 2.3M+ career trajectories with salary benchmarks, demand forecasting, and competition analysis.",
                  features: ["Live market data", "Salary intelligence", "Trend prediction"],
                  color: "indigo"
                },
                {
                  icon: (
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  ),
                  title: "Adaptive Learning Paths",
                  description: "AI-generated step-by-step roadmaps with courses, certifications, and projects tailored to your target roles.",
                  features: ["Custom roadmaps", "Skill gap analysis", "Progress tracking"],
                  color: "cyan"
                }
              ].map((feature, i) => (
                <div key={i} className="group p-8 bg-slate-900/60 backdrop-blur-sm rounded-3xl border border-slate-700/50 hover:border-slate-600/50 transition-all duration-500 hover:scale-105">
                  <div className={`w-16 h-16 bg-gradient-to-br ${
                    feature.color === 'violet' ? 'from-violet-600 to-purple-600' :
                    feature.color === 'indigo' ? 'from-indigo-600 to-blue-600' :
                    'from-cyan-600 to-teal-600'
                  } rounded-3xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform shadow-2xl`}>
                    {feature.icon}
                  </div>
                  
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-violet-200 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-slate-400 mb-6 leading-relaxed">
                    {feature.description}
                  </p>
                  
                  <div className="space-y-2">
                    {feature.features.map((item, j) => (
                      <div key={j} className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${
                          feature.color === 'violet' ? 'bg-violet-500' :
                          feature.color === 'indigo' ? 'bg-indigo-500' :
                          'bg-cyan-500'
                        }`}></div>
                        <span className="text-slate-300 text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enhanced CTA Section */}
        <section className="py-32 px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-indigo-500/5 to-cyan-500/5 rounded-3xl"></div>
          <div className="max-w-5xl mx-auto space-y-12 relative">
            <div className="space-y-8">
              <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 border border-violet-500/30 rounded-full backdrop-blur-sm">
                <span className="text-violet-300 font-medium">Ready to accelerate your career?</span>
              </div>
              
              <h2 className="text-5xl lg:text-7xl xl:text-8xl font-bold leading-tight">
                Transform Your
                <span className="block bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                  Professional Future
                </span>
              </h2>
              
              <p className="text-xl lg:text-2xl text-slate-400 max-w-4xl mx-auto leading-relaxed">
                Join 150,000+ professionals who've unlocked their potential with AI-powered career intelligence. 
                Start your transformation today.
              </p>
            </div>
            
            {!user && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                  <Button 
                    size="lg" 
                    onClick={() => setAuthModalOpen(true)}
                    className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-xl px-12 py-6 font-semibold shadow-2xl shadow-violet-500/25 transform hover:-translate-y-1 hover:shadow-violet-500/40 transition-all duration-300 group"
                  >
                    <span className="group-hover:scale-105 transition-transform">Start Your Transformation</span>
                    <svg className="w-6 h-6 ml-3 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                    className="border-slate-600 text-slate-300 hover:text-white hover:border-violet-500/50 hover:bg-violet-500/10 text-xl px-12 py-6 group transition-all"
                  >
                    <span className="group-hover:scale-105 transition-transform">Learn More</span>
                    <svg className="w-6 h-6 ml-3 group-hover:translate-y-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </Button>
                </div>
                
                <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto text-center">
                  <div className="space-y-2">
                    <div className="text-white font-semibold">Free to Start</div>
                    <div className="text-sm text-slate-500">No credit card required</div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-white font-semibold">5-Min Setup</div>
                    <div className="text-sm text-slate-500">Quick onboarding</div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-white font-semibold">Instant Results</div>
                    <div className="text-sm text-slate-500">Immediate insights</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <Footer />

        {/* Auth Modal */}
        <AuthModal 
          isOpen={authModalOpen} 
          onClose={() => setAuthModalOpen(false)} 
        />
      </div>

      <style jsx>{`
        .animate-gradient-shift {
          background-size: 300% 300%;
          animation: gradientShift 6s ease infinite;
        }
        
        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </>
  )
}