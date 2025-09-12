import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/router'

interface AuthContextType {
  user: User | null
  loading: boolean
  signUp: (email: string, password: string, fullName: string) => Promise<{ user: User | null; error: string | null }>
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: string | null }>
  signOut: () => Promise<void>
  updateProfile: (updates: { full_name?: string; avatar_url?: string }) => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let mounted = true

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        if (error) {
          console.error('Session error:', error)
          return
        }
        
        if (mounted) {
          setUser(session?.user || null)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error getting session:', error)
        if (mounted) {
          setLoading(false)
        }
      }
    }

    getInitialSession()

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return

        console.log('Auth state changed:', event, session?.user?.email)
        setUser(session?.user || null)
        setLoading(false)

        // Handle redirects based on auth state
        if (event === 'SIGNED_IN' && session?.user) {
          console.log('User signed in, redirecting to dashboard...')
          
          // Create or update user profile
          try {
            await createOrUpdateUserProfile(session.user)
          } catch (error) {
            console.error('Error creating user profile:', error)
          }
          
          // Redirect to dashboard after successful sign in
          const currentPath = window.location.pathname
          if (currentPath === '/' || currentPath === '/login' || currentPath === '/signup') {
            router.push('/dashboard')
          }
        } else if (event === 'SIGNED_OUT') {
          console.log('User signed out, redirecting to home...')
          router.push('/')
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router])

  // Create or update user profile in our custom table
  const createOrUpdateUserProfile = async (user: User) => {
    try {
      // Check if profile exists
      const { data: existingProfile, error: fetchError } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError
      }

      const profileData = {
        user_id: user.id,
        current_role_title: '',
        job_title: '',
        experience_level: 'mid' as const,
        industry: '',
        location: '',
        skills: [],
        career_goals: '',
        career_intent: 'explore_options' as const,
        intent_answers: {},
        current_job_satisfaction: 5,
        specific_challenges: [],
        target_timeframe: '',
        career_priorities: [],
        onboarding_completed: false,
        last_active: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      if (existingProfile) {
        // Update existing profile
        const { error: updateError } = await supabase
          .from('user_profiles')
          .update({
            last_active: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)

        if (updateError) {
          console.error('Error updating user profile:', updateError)
        }
      } else {
        // Create new profile
        const { error: insertError } = await supabase
          .from('user_profiles')
          .insert([profileData])

        if (insertError) {
          console.error('Error creating user profile:', insertError)
        }

        // Award welcome achievement
        try {
          await supabase
            .from('user_achievements')
            .insert([{
              user_id: user.id,
              achievement_type: 'profile',
              title: 'Welcome to Traiblix!',
              description: 'Started your career journey',
              points: 50,
              rarity: 'common',
              category: 'onboarding',
              unlocked_at: new Date().toISOString()
            }])
        } catch (achievementError) {
          console.error('Error awarding welcome achievement:', achievementError)
          // Don't throw - this is not critical
        }
      }

      // Create default preferences
      try {
        const { data: existingPrefs } = await supabase
          .from('user_preferences')
          .select('id')
          .eq('user_id', user.id)
          .maybeSingle()

        if (!existingPrefs) {
          await supabase
            .from('user_preferences')
            .insert([{
              user_id: user.id,
              email_notifications: true,
              push_notifications: true,
              weekly_insights: true,
              recommendation_frequency: 'weekly',
              privacy_level: 'private',
              theme_preference: 'dark',
              language: 'en',
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
            }])
        }
      } catch (prefsError) {
        console.error('Error creating user preferences:', prefsError)
        // Don't throw - this is not critical
      }

    } catch (error) {
      console.error('Error in createOrUpdateUserProfile:', error)
      throw error
    }
  }

  const handleSignUp = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName
          }
        }
      })

      if (error) {
        return {
          user: null,
          error: getErrorMessage(error)
        }
      }

      return {
        user: data.user,
        error: null
      }
    } catch (error) {
      console.error('Signup error:', error)
      return {
        user: null,
        error: 'An unexpected error occurred during signup'
      }
    }
  }

  const handleSignIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        return {
          user: null,
          error: getErrorMessage(error)
        }
      }

      return {
        user: data.user,
        error: null
      }
    } catch (error) {
      console.error('Signin error:', error)
      return {
        user: null,
        error: 'An unexpected error occurred during signin'
      }
    }
  }

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('Signout error:', error)
      }
    } catch (error) {
      console.error('Signout error:', error)
    }
  }

  const updateProfile = async (updates: { full_name?: string; avatar_url?: string }) => {
    try {
      const { error } = await supabase.auth.updateUser({
        data: updates
      })

      if (error) {
        return { error: getErrorMessage(error) }
      }

      return { error: null }
    } catch (error) {
      console.error('Profile update error:', error)
      return { error: 'Failed to update profile' }
    }
  }

  // Convert Supabase auth errors to user-friendly messages
  const getErrorMessage = (error: AuthError): string => {
    switch (error.message) {
      case 'Invalid login credentials':
        return 'Invalid email or password. Please check your credentials and try again.'
      case 'Email not confirmed':
        return 'Please check your email and click the confirmation link before signing in.'
      case 'User already registered':
        return 'An account with this email already exists. Please sign in instead.'
      case 'Password should be at least 6 characters':
        return 'Password must be at least 6 characters long.'
      case 'Signup requires a valid email':
        return 'Please enter a valid email address.'
      case 'Unable to validate email address: invalid format':
        return 'Please enter a valid email address.'
      case 'Password too weak':
        return 'Please choose a stronger password with at least 8 characters, including letters and numbers.'
      case 'Email rate limit exceeded':
        return 'Too many requests. Please wait a few minutes before trying again.'
      case 'Invalid email or password':
        return 'Invalid email or password. Please check your credentials and try again.'
      case 'Too many requests':
        return 'Too many login attempts. Please wait a few minutes before trying again.'
      case 'Email link is invalid or has expired':
        return 'The email link is invalid or has expired. Please request a new one.'
      default:
        return error.message || 'An unexpected error occurred. Please try again.'
    }
  }

  const value = {
    user,
    loading,
    signUp: handleSignUp,
    signIn: handleSignIn,
    signOut: handleSignOut,
    updateProfile
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}