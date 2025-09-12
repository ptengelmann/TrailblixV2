// src/lib/auth.ts
import { supabase } from './supabase'
import type { User, Session } from '@supabase/supabase-js'

export interface AuthResponse {
  user: User | null
  error: string | null
  success: boolean
}

class AuthService {
  // Get current session
  async getSession(): Promise<Session | null> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      if (error) {
        console.error('Session error:', error)
        return null
      }
      return session
    } catch (error) {
      console.error('Get session error:', error)
      return null
    }
  }

  // Get current user
  async getUser(): Promise<User | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      if (error) {
        console.error('Get user error:', error)
        return null
      }
      return user
    } catch (error) {
      console.error('Get user error:', error)
      return null
    }
  }

  // Sign up with email and password
  async signUp(email: string, password: string, fullName: string): Promise<AuthResponse> {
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
        console.error('Signup error:', error)
        return {
          user: null,
          error: this.getErrorMessage(error),
          success: false
        }
      }

      // Create initial user profile if signup successful
      if (data.user) {
        await this.createInitialProfile(data.user, fullName)
      }

      return {
        user: data.user,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Signup error:', error)
      return {
        user: null,
        error: 'An unexpected error occurred during signup',
        success: false
      }
    }
  }

  // Sign in with email and password
  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        console.error('Signin error:', error)
        return {
          user: null,
          error: this.getErrorMessage(error),
          success: false
        }
      }

      return {
        user: data.user,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Signin error:', error)
      return {
        user: null,
        error: 'An unexpected error occurred during signin',
        success: false
      }
    }
  }

  // Sign out
  async signOut(): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('Signout error:', error)
        return { error: this.getErrorMessage(error) }
      }
      return { error: null }
    } catch (error) {
      console.error('Signout error:', error)
      return { error: 'Failed to sign out' }
    }
  }

  // Reset password
  async resetPassword(email: string): Promise<{ error: string | null; success: boolean }> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        console.error('Reset password error:', error)
        return { error: this.getErrorMessage(error), success: false }
      }

      return { error: null, success: true }
    } catch (error) {
      console.error('Reset password error:', error)
      return { error: 'Failed to send reset email', success: false }
    }
  }

  // Update password
  async updatePassword(newPassword: string): Promise<{ error: string | null; success: boolean }> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) {
        console.error('Update password error:', error)
        return { error: this.getErrorMessage(error), success: false }
      }

      return { error: null, success: true }
    } catch (error) {
      console.error('Update password error:', error)
      return { error: 'Failed to update password', success: false }
    }
  }

  // Listen for auth state changes
  onAuthStateChange(callback: (event: string, session: Session | null) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }

  // Create initial user profile
  private async createInitialProfile(user: User, fullName: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .insert([{
          user_id: user.id,
          current_role: '',
          experience_level: 'mid',
          skills: [],
          career_intent: 'explore_options',
          profile_completion_score: 10,
          onboarding_completed: false,
          last_active: new Date().toISOString()
        }])

      if (error) {
        console.error('Error creating initial profile:', error)
      }

      // Award welcome achievement
      await supabase
        .from('user_achievements')
        .insert([{
          user_id: user.id,
          achievement_type: 'profile',
          title: 'Welcome to Traiblix!',
          description: 'Started your career journey',
          points: 50,
          unlocked_at: new Date().toISOString()
        }])

    } catch (error) {
      console.error('Error in createInitialProfile:', error)
    }
  }

  // Convert Supabase auth errors to user-friendly messages
  private getErrorMessage(error: any): string {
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
      default:
        return error.message || 'An unexpected error occurred. Please try again.'
    }
  }
}

export const auth = new AuthService()