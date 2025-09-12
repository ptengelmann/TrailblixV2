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

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Interactive mockup - user can control it
  const mockupSteps = [
    {
      title: "Complete Your Profile",
      subtitle: "Tell us about your background",
      component: (
        <div className="space-y-6 p-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Current Role</label>
              <div className="relative">
                <input 
                  type="text" 
                  value="Marketing Manager"
                  className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  readOnly
                />
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 to-transparent rounded-lg animate-pulse"></div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Experience</label>
                <select className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option>Mid-level (5+ years)</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Industry</label>
                <select className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                  <option>Technology</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Skills</label>
              <div className="flex flex-wrap gap-2">
                {["Digital Marketing", "Analytics", "Strategy", "Leadership"].map((skill, i) => (
                  <div key={i} className="px-3 py-1 bg-violet-500/20 border border-violet-500/40 rounded-full text-violet-300 text-sm">
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "AI Analysis Running",
      subtitle: "Processing your career data...",
      component: (
        <div className="p-8 text-center">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-6"></div>
            <div className="absolute inset-0 w-24 h-24 border-4 border-transparent border-r-indigo-500/50 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <div className="space-y-2 text-slate-300">
            <div className="animate-pulse">Analyzing 2.3M career trajectories...</div>
            <div className="animate-pulse" style={{ animationDelay: '1s' }}>Matching your skills to market demands...</div>
            <div className="animate-pulse" style={{ animationDelay: '2s' }}>Calculating growth opportunities...</div>
          </div>
        </div>
      )
    },
    {
      title: "Career Recommendations",
      subtitle: "Your personalized career paths",
      component: (
        <div className="space-y-4 p-6">
          <div className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-600/10 border border-green-500/20 rounded-xl hover:border-green-500/40 transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-green-400">Senior Product Marketing Manager</div>
              <div className="text-2xl font-bold text-green-400">95%</div>
            </div>
            <div className="text-sm text-slate-400 mb-2">Tech Startup • San Francisco</div>
            <div className="flex justify-between items-center">
              <div className="text-sm text-slate-300">$140k - $180k</div>
              <div className="px-2 py-1 bg-green-500/20 rounded text-xs text-green-300">Perfect Match</div>
            </div>
          </div>
          
          <div className="p-4 bg-gradient-to-r from-blue-500/10 to-cyan-600/10 border border-blue-500/20 rounded-xl hover:border-blue-500/40 transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-blue-400">Growth Marketing Director</div>
              <div className="text-2xl font-bold text-blue-400">88%</div>
            </div>
            <div className="text-sm text-slate-400 mb-2">Mid-size Company • Remote</div>
            <div className="flex justify-between items-center">
              <div className="text-sm text-slate-300">$120k - $150k</div>
              <div className="px-2 py-1 bg-blue-500/20 rounded text-xs text-blue-300">Great Fit</div>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-xl hover:border-purple-500/40 transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold text-purple-400">VP of Marketing</div>
              <div className="text-2xl font-bold text-purple-400">82%</div>
            </div>
            <div className="text-sm text-slate-400 mb-2">Enterprise • New York</div>
            <div className="flex justify-between items-center">
              <div className="text-sm text-slate-300">$180k - $220k</div>
              <div className="px-2 py-1 bg-purple-500/20 rounded text-xs text-purple-300">Stretch Goal</div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Learning Path Created",
      subtitle: "Your roadmap to success",
      component: (
        <div className="space-y-4 p-6">
          <div className="flex items-center space-x-4 p-4 bg-slate-800/40 rounded-xl">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-white">Product Strategy Fundamentals</div>
              <div className="text-sm text-slate-400">Completed • 2 weeks ago</div>
            </div>
            <div className="text-green-400 text-sm font-medium">✓ Done</div>
          </div>

          <div className="flex items-center space-x-4 p-4 bg-slate-800/40 rounded-xl border border-violet-500/30">
            <div className="w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">2</span>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-white">Advanced Analytics Certification</div>
              <div className="text-sm text-slate-400">In Progress • 60% complete</div>
            </div>
            <div className="text-violet-400 text-sm font-medium">Current</div>
          </div>

          <div className="flex items-center space-x-4 p-4 bg-slate-800/20 rounded-xl">
            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
              <span className="text-slate-300 font-bold text-sm">3</span>
            </div>
            <div className="flex-1">
              <div className="font-semibold text-slate-300">Leadership & Team Management</div>
              <div className="text-sm text-slate-500">Estimated: 6 weeks</div>
            </div>
            <div className="text-slate-500 text-sm font-medium">Upcoming</div>
          </div>

          <div className="mt-6 p-3 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-lg">
            <div className="text-sm text-violet-300">
              <strong>Timeline:</strong> 4-6 months to reach target role readiness
            </div>
          </div>
        </div>
      )
    }
  ]

  const journeySteps = [
    {
      title: "Upload Your Profile",
      description: "Share your experience, skills, and career goals. Takes less than 5 minutes to get started with our smart form.",
      side: "left"
    },
    {
      title: "AI Analyzes Your Potential",
      description: "Our neural networks process your profile against 2.3M career trajectories to understand your unique market position.",
      side: "right"
    },
    {
      title: "Get Ranked Recommendations", 
      description: "Receive personalized career opportunities with match scores, salary ranges, and growth potential based on real-time data.",
      side: "left"
    },
    {
      title: "Follow Your Learning Path",
      description: "Get a customized roadmap with specific courses, certifications, and skills to develop for your target roles.",
      side: "right"
    },
    {
      title: "Land Your Dream Role",
      description: "With AI insights and a clear development plan, confidently pursue and secure your ideal career opportunity.",
      side: "left"
    }
  ]

  return (
    <>
      <Head>
        <title>Traiblix - AI-Powered Career Intelligence Platform</title>
        <meta name="description" content="Transform your career with AI-driven insights, personalized recommendations, and real-time market intelligence." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        {/* Dynamic background */}
        <div 
          className="fixed inset-0 opacity-30 pointer-events-none"
          style={{
            background: `radial-gradient(600px circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(139, 92, 246, 0.15), transparent 40%)`
          }}
        />
        
        {/* Background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-violet-600/20 to-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-1/2 -left-40 w-80 h-80 bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute -bottom-40 right-1/4 w-80 h-80 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
        </div>

        {/* Navigation */}
        <Navbar variant="transparent" onAuthClick={() => setAuthModalOpen(true)} />

        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left side - Content */}
              <div className="space-y-8">
                <div className="inline-flex items-center px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full backdrop-blur-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
                  <span className="text-sm font-medium text-violet-300">AI-Powered Career Intelligence</span>
                </div>
                
                <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                  Your Career,
                  <span className="block bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                    AI-Optimized
                  </span>
                </h1>
                
                <p className="text-xl text-slate-400 leading-relaxed max-w-lg">
                  Neural networks analyze millions of career paths to discover your ideal trajectory with real-time market intelligence and personalized guidance.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  {user ? (
                    <Button 
                      size="lg" 
                      onClick={() => window.location.href = '/dashboard'}
                      className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-lg px-8 py-4 shadow-xl shadow-violet-500/25 transform hover:-translate-y-1 transition-all"
                    >
                      Open Dashboard
                    </Button>
                  ) : (
                    <Button 
                      size="lg" 
                      onClick={() => setAuthModalOpen(true)}
                      className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-lg px-8 py-4 shadow-xl shadow-violet-500/25 transform hover:-translate-y-1 transition-all"
                    >
                      Start Free Analysis
                    </Button>
                  )}
                  
                  <div className="flex items-center space-x-6 text-sm text-slate-500">
                    <div>150K+ users</div>
                    <div>97% accuracy</div>
                    <div>Free to start</div>
                  </div>
                </div>
              </div>

              {/* Right side - Interactive Mockup */}
              <div className="relative">
                {/* Main mockup container */}
                <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden">
                  {/* Mockup header */}
                  <div className="bg-slate-800/60 px-6 py-4 border-b border-slate-700/50 backdrop-blur-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                      </div>
                      <div className="text-sm text-slate-400 font-mono">traiblix.com/dashboard</div>
                      <div className="w-16"></div>
                    </div>
                  </div>

                  {/* Tab navigation */}
                  <div className="bg-slate-800/40 px-6 py-2 border-b border-slate-700/30">
                    <div className="flex space-x-1">
                      {mockupSteps.map((step, index) => (
                        <button
                          key={index}
                          onClick={() => setMockupStep(index)}
                          className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all ${
                            index === mockupStep
                              ? 'bg-slate-700/60 text-white border-b-2 border-violet-500'
                              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                          }`}
                        >
                          {index + 1}. {step.title.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mockup content */}
                  <div className="h-96 overflow-hidden">
                    <div className="p-4">
                      <div className="mb-4">
                        <h3 className="text-xl font-bold text-white mb-1">
                          {mockupSteps[mockupStep].title}
                        </h3>
                        <p className="text-sm text-slate-400">
                          {mockupSteps[mockupStep].subtitle}
                        </p>
                      </div>
                      {mockupSteps[mockupStep].component}
                    </div>
                  </div>

                  {/* Bottom action bar */}
                  <div className="bg-slate-800/40 px-6 py-4 border-t border-slate-700/30">
                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        {mockupSteps.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setMockupStep(index)}
                            className={`w-2 h-2 rounded-full transition-all ${
                              index === mockupStep ? 'bg-violet-500' : 'bg-slate-600 hover:bg-slate-500'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="text-xs text-slate-500">
                        Step {mockupStep + 1} of {mockupSteps.length}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating elements */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-violet-500/10 rounded-3xl blur-xl animate-pulse"></div>
                <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-indigo-500/10 rounded-2xl blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works - Journey Steps */}
        <section id="how-it-works" className="py-32 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-24">
              <h2 className="text-4xl lg:text-6xl font-bold mb-6">
                How We Transform
                <span className="block bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  Your Career
                </span>
              </h2>
              <p className="text-xl text-slate-400 max-w-3xl mx-auto">
                A simple 5-step journey powered by AI that turns career confusion into clarity and growth.
              </p>
            </div>

            <div className="space-y-32">
              {journeySteps.map((step, index) => (
                <div key={index} className={`flex items-center gap-20 ${step.side === 'right' ? 'flex-row-reverse' : ''}`}>
                  {/* Content */}
                  <div className="flex-1 space-y-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg">
                        {index + 1}
                      </div>
                      <div className="text-sm font-medium text-violet-400 uppercase tracking-wider">
                        Step {index + 1}
                      </div>
                    </div>
                    
                    <h3 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
                      {step.title}
                    </h3>
                    
                    <p className="text-xl text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Visual */}
                  <div className="flex-1">
                    <div className="bg-slate-900/60 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50 h-80 flex items-center justify-center">
                      {/* Step-specific visuals */}
                      {index === 0 && (
                        <div className="space-y-6 w-full">
                          <div className="space-y-4">
                            <div className="h-3 bg-gradient-to-r from-violet-500 to-transparent rounded w-3/4"></div>
                            <div className="h-3 bg-gradient-to-r from-violet-500 to-transparent rounded w-1/2"></div>
                            <div className="h-3 bg-gradient-to-r from-violet-500 to-transparent rounded w-2/3"></div>
                          </div>
                          <div className="flex space-x-2">
                            <div className="px-4 py-2 bg-violet-600 rounded-lg text-white text-sm font-medium">Save Profile</div>
                          </div>
                        </div>
                      )}
                      
                      {index === 1 && (
                        <div className="text-center">
                          <div className="relative mb-6">
                            <div className="w-20 h-20 border-4 border-violet-600/30 border-t-violet-600 rounded-full animate-spin mx-auto"></div>
                            <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-r-indigo-500/50 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse' }}></div>
                          </div>
                          <div className="text-violet-400 font-medium">Processing 2.3M career paths...</div>
                        </div>
                      )}
                      
                      {index === 2 && (
                        <div className="space-y-4 w-full">
                          <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-600/10 border border-green-500/30 rounded-xl">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-semibold text-green-400">Product Manager</div>
                                <div className="text-sm text-slate-400">$120k-160k</div>
                              </div>
                              <div className="text-2xl font-bold text-green-400">95%</div>
                            </div>
                          </div>
                          <div className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-600/10 border border-blue-500/30 rounded-xl">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-semibold text-blue-400">Growth Lead</div>
                                <div className="text-sm text-slate-400">$100k-140k</div>
                              </div>
                              <div className="text-2xl font-bold text-blue-400">87%</div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {index === 3 && (
                        <div className="space-y-4 w-full">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <span className="text-white">Product Strategy Course</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center text-white font-bold">2</div>
                            <span className="text-slate-300">Leadership Certification</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center text-slate-400 font-bold">3</div>
                            <span className="text-slate-400">Data Analytics</span>
                          </div>
                        </div>
                      )}
                      
                      {index === 4 && (
                        <div className="text-center">
                          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div className="text-green-400 font-bold text-lg">Dream Job Secured!</div>
                          <div className="text-sm text-slate-400 mt-1">+45% salary increase</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-slate-900/50 to-slate-800/30">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              {[
                { value: "150K+", label: "Careers Transformed" },
                { value: "97%", label: "Prediction Accuracy" },
                { value: "$2.1B", label: "Total Salary Growth" },
                { value: "8mo", label: "Average Success Time" }
              ].map((stat, i) => (
                <div key={i} className="group cursor-default">
                  <div className="text-4xl lg:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform">
                    {stat.value}
                  </div>
                  <div className="text-slate-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <h2 className="text-5xl lg:text-7xl font-bold">
              Ready to Transform
              <span className="block bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Your Career?
              </span>
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              Join 150,000+ professionals who've unlocked their potential with AI-powered career intelligence.
            </p>
            {!user && (
              <div className="space-y-6">
                <Button 
                  size="lg" 
                  onClick={() => setAuthModalOpen(true)}
                  className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-xl px-12 py-5 font-semibold shadow-2xl shadow-violet-500/25 transform hover:-translate-y-1 transition-all"
                >
                  Start Your Transformation
                </Button>
                <div className="text-sm text-slate-500">
                  Free to start • No credit card required • 5-minute setup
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
    </>
  )
}