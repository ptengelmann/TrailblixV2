import Head from 'next/head'
import React, { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/router'
import { UserProfile, UserAchievement, CareerRecommendation } from '@/types/database'

interface DashboardStats {
  profileCompletion: number
  assessmentsCompleted: number
  recommendationsCount: number
  learningPathsActive: number
  totalSkills: number
  achievementsUnlocked: number
  totalPoints: number
  lastActive: string
}

interface DashboardData {
  userProfile: UserProfile | null
  stats: DashboardStats
  recentAchievements: UserAchievement[]
  topRecommendations: CareerRecommendation[]
}

// Custom Icon Components
const Icons = {
  User: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  
  Brain: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  
  Target: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" strokeWidth={2}/>
      <circle cx="12" cy="12" r="6" strokeWidth={2}/>
      <circle cx="12" cy="12" r="2" strokeWidth={2}/>
    </svg>
  ),
  
  BookOpen: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  
  Lightning: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
    </svg>
  ),
  
  Trophy: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
  ),
  
  Award: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="8" r="7" strokeWidth={2}/>
      <path d="M8.21 13.89L7 23l5-3 5 3-1.21-9.12" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}/>
    </svg>
  ),
  
  Rocket: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M12 15v-3m0 0V9m0 3h3m-3 0H9m12 6a9 9 0 11-18 0 9 9 0 0118 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 19c-4.286 0-7-2.714-7-7 0-4.286 2.714-7 7-7s7 2.714 7 7c0 4.286-2.714 7-7 7z" />
    </svg>
  ),
  
  Home: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  
  Building: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  
  TrendingUp: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <polyline points="23,6 13.5,15.5 8.5,10.5 1,18" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}/>
      <polyline points="17,6 23,6 23,12" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}/>
    </svg>
  ),
  
  Fire: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2c1.74 3.77 4.7 6.47 8.5 7.5v2c-2.1-.3-4-.9-5.5-1.5v1.5c1.34.6 2.84 1 4.5 1v2c-5.5 0-10-4.5-10-10 0-1.4.3-2.7.8-3.9L8 4.1C6.8 5.9 6 8.2 6 10.5c0 3.3 2.7 6 6 6s6-2.7 6-6c0-2.3-.8-4.6-2-6.4L12 2z"/>
    </svg>
  ),
  
  Edit: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  
  Target2: ({ className = "w-6 h-6" }: { className?: string }) => (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )
}

// Enhanced loading component
function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <nav className="bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-slate-700 rounded-xl animate-pulse"></div>
              <div className="h-6 w-20 bg-slate-700 rounded animate-pulse"></div>
            </div>
            <div className="flex space-x-4">
              <div className="h-10 w-16 bg-slate-700 rounded-lg animate-pulse"></div>
              <div className="h-10 w-20 bg-slate-700 rounded-lg animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        <div className="h-12 w-80 bg-slate-700 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 bg-slate-800/40 rounded-3xl animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Quick Actions Component with enhanced design
function QuickActions({ userProfile }: { userProfile: UserProfile | null }) {
  const router = useRouter()
  
  const getNextActions = () => {
    if (!userProfile) {
      return [
        {
          title: 'Complete Profile',
          description: 'Set up your career profile',
          icon: Icons.User,
          href: '/profile',
          priority: 'high'
        }
      ]
    }

    const actions = []
    
    if (userProfile.profile_completion_score < 100) {
      actions.push({
        title: 'Complete Profile',
        description: `${userProfile.profile_completion_score}% complete`,
        icon: Icons.Edit,
        href: '/profile',
        priority: 'high'
      })
    }

    actions.push({
      title: 'Take Assessment',
      description: 'Discover your strengths',
      icon: Icons.Brain,
      href: '/assessment',
      priority: 'medium'
    })

    actions.push({
      title: 'Get Recommendations',
      description: 'AI career insights',
      icon: Icons.Target,
      href: '/recommendations',
      priority: 'medium'
    })

    return actions.slice(0, 3)
  }

  const actions = getNextActions()

  return (
    <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-white">Recommended Actions</h3>
        <div className="text-sm text-slate-400">Next steps for you</div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actions.map((action, index) => (
          <div
            key={index}
            className={`group relative overflow-hidden rounded-2xl border-2 transition-all duration-300 hover:scale-105 cursor-pointer ${
              action.priority === 'high' 
                ? 'border-violet-500/50 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 hover:border-violet-500 hover:shadow-2xl hover:shadow-violet-500/25'
                : 'border-slate-600/50 bg-slate-700/20 hover:border-slate-500 hover:bg-slate-700/40'
            }`}
            onClick={() => router.push(action.href)}
          >
            <div className="p-6 relative z-10">
              <div className="mb-3 group-hover:scale-110 transition-transform">
                <action.icon className="w-8 h-8 text-violet-400" />
              </div>
              <h4 className="font-bold text-white text-lg mb-2 group-hover:text-violet-100 transition-colors">
                {action.title}
              </h4>
              <p className="text-slate-400 text-sm group-hover:text-slate-300 transition-colors">
                {action.description}
              </p>
            </div>
            
            {/* Animated background effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Enhanced Stats Cards
function StatsGrid({ stats }: { stats: DashboardStats }) {
  const statCards = [
    {
      title: 'Profile Completion',
      value: `${stats.profileCompletion}%`,
      change: stats.profileCompletion === 100 ? 'Complete!' : `${100 - stats.profileCompletion}% remaining`,
      icon: Icons.User,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-500/10 to-cyan-500/10'
    },
    {
      title: 'Assessments',
      value: stats.assessmentsCompleted.toString(),
      change: stats.assessmentsCompleted === 4 ? 'All done!' : `${4 - stats.assessmentsCompleted} remaining`,
      icon: Icons.Brain,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-500/10 to-pink-500/10'
    },
    {
      title: 'Recommendations',
      value: stats.recommendationsCount.toString(),
      change: stats.recommendationsCount > 0 ? 'Available' : 'Complete profile first',
      icon: Icons.Target,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-500/10 to-emerald-500/10'
    },
    {
      title: 'Learning Paths',
      value: stats.learningPathsActive.toString(),
      change: stats.learningPathsActive > 0 ? 'In progress' : 'Start learning',
      icon: Icons.BookOpen,
      color: 'from-orange-500 to-red-500',
      bgColor: 'from-orange-500/10 to-red-500/10'
    },
    {
      title: 'Skills Tracked',
      value: stats.totalSkills.toString(),
      change: 'Skills in profile',
      icon: Icons.Lightning,
      color: 'from-indigo-500 to-purple-500',
      bgColor: 'from-indigo-500/10 to-purple-500/10'
    },
    {
      title: 'Total Points',
      value: stats.totalPoints.toString(),
      change: `${stats.achievementsUnlocked} achievements`,
      icon: Icons.Trophy,
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'from-yellow-500/10 to-orange-500/10'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {statCards.map((stat, index) => (
        <div 
          key={index}
          className="group relative bg-slate-800/40 backdrop-blur-sm rounded-3xl p-6 border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl"
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="group-hover:scale-110 transition-transform">
                <stat.icon className="w-8 h-8 text-slate-400 group-hover:text-violet-400 transition-colors" />
              </div>
              <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${stat.color} text-white text-xs font-medium`}>
                Active
              </div>
            </div>
            
            <h3 className="text-3xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-white group-hover:to-violet-200 transition-all">
              {stat.value}
            </h3>
            <p className="text-sm font-medium text-slate-400 mb-2">{stat.title}</p>
            <p className="text-xs text-slate-500">{stat.change}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// Recent Activity Component
function RecentActivity({ 
  achievements, 
  recommendations 
}: { 
  achievements: UserAchievement[]
  recommendations: CareerRecommendation[]
}) {
  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Recent Achievements */}
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <Icons.Award className="w-8 h-8 mr-3 text-yellow-500" />
            Recent Achievements
          </h3>
          <div className="text-sm text-slate-400">
            {achievements.length} unlocked
          </div>
        </div>

        {achievements.length > 0 ? (
          <div className="space-y-4">
            {achievements.slice(0, 3).map((achievement) => (
              <div key={achievement.id} className="flex items-center p-4 rounded-2xl bg-slate-700/30 hover:bg-slate-700/50 transition-all group">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Icons.Trophy className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-white group-hover:text-yellow-200 transition-colors">
                    {achievement.title}
                  </h4>
                  <p className="text-sm text-slate-400">{achievement.description}</p>
                  <div className="flex items-center mt-2 space-x-2">
                    <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-lg">
                      +{achievement.points} pts
                    </span>
                    <span className={`text-xs px-2 py-1 rounded-lg ${
                      achievement.rarity === 'rare' ? 'bg-purple-500/20 text-purple-400' :
                      achievement.rarity === 'uncommon' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {achievement.rarity}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Icons.Target2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">No achievements yet</p>
            <p className="text-sm text-slate-500">Complete your profile to start earning achievements!</p>
          </div>
        )}
      </div>

      {/* Top Recommendations */}
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-8 border border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white flex items-center">
            <Icons.Target className="w-8 h-8 mr-3 text-violet-500" />
            Top Recommendations
          </h3>
          {recommendations.length > 0 && (
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => window.location.href = '/recommendations'}
              className="text-violet-400 hover:text-violet-300"
            >
              View All
            </Button>
          )}
        </div>

        {recommendations.length > 0 ? (
          <div className="space-y-4">
            {recommendations.slice(0, 3).map((rec) => (
              <div key={rec.id} className="p-4 rounded-2xl bg-slate-700/30 hover:bg-slate-700/50 transition-all group cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-white group-hover:text-violet-200 transition-colors line-clamp-2">
                    {rec.job_title}
                  </h4>
                  <div className="flex items-center ml-4">
                    <span className={`text-sm font-bold px-2 py-1 rounded-lg ${
                      rec.match_score >= 80 ? 'text-green-400 bg-green-500/20' :
                      rec.match_score >= 60 ? 'text-yellow-400 bg-yellow-500/20' :
                      'text-red-400 bg-red-500/20'
                    }`}>
                      {rec.match_score}%
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-400 mb-3">{rec.company_type} • {rec.industry}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">
                    ${rec.salary_range.min.toLocaleString()} - ${rec.salary_range.max.toLocaleString()}
                  </span>
                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    {rec.remote_friendly ? (
                      <Icons.Home className="w-4 h-4" />
                    ) : (
                      <Icons.Building className="w-4 h-4" />
                    )}
                    {rec.market_timing === 'excellent' ? (
                      <Icons.Fire className="w-4 h-4 text-red-500" />
                    ) : (
                      <Icons.TrendingUp className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Icons.Rocket className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 mb-4">No recommendations yet</p>
            <p className="text-sm text-slate-500">Complete your profile and assessments to get personalized career recommendations!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    userProfile: null,
    stats: {
      profileCompletion: 0,
      assessmentsCompleted: 0,
      recommendationsCount: 0,
      learningPathsActive: 0,
      totalSkills: 0,
      achievementsUnlocked: 0,
      totalPoints: 0,
      lastActive: new Date().toISOString()
    },
    recentAchievements: [],
    topRecommendations: []
  })

  useEffect(() => {
    if (user) {
      loadDashboardData()
    }
  }, [user])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      console.log('Loading dashboard data for user:', user?.id)
      
      // Load all data in parallel for better performance
      const [
        profileResult,
        statsResult,
        achievementsResult,
        recommendationsResult
      ] = await Promise.allSettled([
        // Load user profile
        supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', user!.id)
          .maybeSingle(),
        
        // Load dashboard stats using the view
        supabase
          .from('user_dashboard_stats')
          .select('*')
          .eq('user_id', user!.id)
          .maybeSingle(),
        
        // Load recent achievements
        supabase
          .from('user_achievements')
          .select('*')
          .eq('user_id', user!.id)
          .order('unlocked_at', { ascending: false })
          .limit(5),
        
        // Load top recommendations
        supabase
          .from('career_recommendations')
          .select('*')
          .eq('user_id', user!.id)
          .order('match_score', { ascending: false })
          .limit(5)
      ])

      // Process results
      const profile = profileResult.status === 'fulfilled' ? profileResult.value.data : null
      const stats = statsResult.status === 'fulfilled' ? statsResult.value.data : null
      const achievements = achievementsResult.status === 'fulfilled' ? achievementsResult.value.data || [] : []
      const recommendations = recommendationsResult.status === 'fulfilled' ? recommendationsResult.value.data || [] : []

      // If no stats from view, calculate manually
      let dashboardStats: DashboardStats
      if (stats) {
        dashboardStats = {
          profileCompletion: stats.profile_completion || 0,
          assessmentsCompleted: stats.assessments_completed || 0,
          recommendationsCount: stats.recommendations_count || 0,
          learningPathsActive: stats.learning_paths_active || 0,
          totalSkills: stats.total_skills || 0,
          achievementsUnlocked: stats.achievements_unlocked || 0,
          totalPoints: stats.total_points || 0,
          lastActive: stats.last_active || new Date().toISOString()
        }
      } else {
        // Fallback calculation
        dashboardStats = {
          profileCompletion: profile?.profile_completion_score || 0,
          assessmentsCompleted: 0, // Would need separate query
          recommendationsCount: recommendations.length,
          learningPathsActive: 0, // Would need separate query
          totalSkills: profile?.skills?.length || 0,
          achievementsUnlocked: achievements.length,
          totalPoints: achievements.reduce((sum, a) => sum + (a.points || 0), 0),
          lastActive: profile?.last_active || new Date().toISOString()
        }
      }

      setDashboardData({
        userProfile: profile,
        stats: dashboardStats,
        recentAchievements: achievements as UserAchievement[],
        topRecommendations: recommendations as CareerRecommendation[]
      })

      console.log('Dashboard data loaded successfully')
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <DashboardSkeleton />
  }

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'

  return (
    <ProtectedRoute>
      <Head>
        <title>Dashboard - Traiblix</title>
        <meta name="description" content="Your AI-powered career dashboard" />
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
                  <div className="text-xs text-slate-500">Career Intelligence</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="hidden sm:flex items-center space-x-6 text-sm">
                  <button 
                    onClick={() => router.push('/profile')}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    Profile
                  </button>
                  <button 
                    onClick={() => router.push('/assessment')}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    Assessments
                  </button>
                  <button 
                    onClick={() => router.push('/recommendations')}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    Recommendations
                  </button>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="hidden sm:block text-right">
                    <div className="text-white font-medium">Welcome back, {userName}</div>
                    <div className="text-xs text-slate-400">
                      {dashboardData.stats.totalPoints} points • {dashboardData.stats.achievementsUnlocked} achievements
                    </div>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    onClick={() => signOut()}
                    className="text-slate-300 hover:text-white hover:bg-slate-800/50 group transition-all"
                  >
                    <svg className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Enhanced Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-600/3 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '4s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 py-12">
          {/* Enhanced Header */}
          <div className="mb-12">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
              <div>
                <h2 className="text-5xl font-bold text-white mb-4">
                  Career Dashboard
                </h2>
                <p className="text-xl text-slate-400 max-w-2xl">
                  Track your progress, discover opportunities, and accelerate your career growth with AI-powered insights.
                </p>
              </div>
              
              <div className="lg:text-right mt-6 lg:mt-0">
                <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium backdrop-blur-sm">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  Profile {dashboardData.stats.profileCompletion}% Complete
                </div>
              </div>
            </div>

            {/* Progress indicator for incomplete profiles */}
            {dashboardData.stats.profileCompletion < 100 && (
              <div className="mb-8 p-6 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-500/20 rounded-3xl backdrop-blur-sm">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-2">Complete Your Profile</h3>
                    <p className="text-violet-300 mb-4">
                      Unlock better AI recommendations by completing your career profile.
                    </p>
                    <div className="w-full bg-slate-700/50 rounded-full h-2 mb-4">
                      <div 
                        className="bg-gradient-to-r from-violet-500 to-indigo-600 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${dashboardData.stats.profileCompletion}%` }}
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={() => router.push('/profile')}
                    className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/25 ml-6"
                  >
                    Complete Profile
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <QuickActions userProfile={dashboardData.userProfile} />

          {/* Stats Grid */}
          <StatsGrid stats={dashboardData.stats} />

          {/* Recent Activity */}
          <RecentActivity 
            achievements={dashboardData.recentAchievements}
            recommendations={dashboardData.topRecommendations}
          />
        </div>
      </div>
    </ProtectedRoute>
  )
}