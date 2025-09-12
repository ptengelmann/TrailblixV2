import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface SignupFormProps {
  onToggleMode: () => void
  onClose?: () => void
}

export function SignupForm({ onToggleMode, onClose }: SignupFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { signUp } = useAuth()

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { score: 0, label: '', color: '' }
    if (password.length < 6) return { score: 1, label: 'Weak', color: 'text-red-400' }
    if (password.length < 8) return { score: 2, label: 'Fair', color: 'text-yellow-400' }
    if (password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return { score: 4, label: 'Strong', color: 'text-green-400' }
    }
    return { score: 3, label: 'Good', color: 'text-blue-400' }
  }

  const passwordStrength = getPasswordStrength(password)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validation
    if (!fullName.trim()) {
      setError('Please enter your full name')
      setLoading(false)
      return
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    try {
      await signUp(email, password, fullName)
      if (onClose) {
        onClose()
      }
    } catch (error: any) {
      console.error('Signup error:', error)
      
      if (error.message?.includes('User already registered')) {
        setError('An account with this email already exists. Please sign in instead.')
      } else if (error.message?.includes('Invalid email')) {
        setError('Please enter a valid email address.')
      } else {
        setError(error.message || 'Failed to create account. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-white mb-2">Create your account</h2>
        <p className="text-slate-400">Start your AI-powered career journey today</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl backdrop-blur-sm">
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <Input
            id="fullName"
            type="text"
            label="Full Name"
            value={fullName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)}
            required
            placeholder="Enter your full name"
            className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 focus:border-violet-500 focus:ring-violet-500"
          />

          <Input
            id="email"
            type="email"
            label="Email Address"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
            placeholder="Enter your email address"
            className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 focus:border-violet-500 focus:ring-violet-500"
          />

          <div>
            <Input
              id="password"
              type="password"
              label="Password"
              value={password}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              required
              placeholder="Create a strong password"
              className="bg-slate-800/50 border-slate-600 text-white placeholder-slate-400 focus:border-violet-500 focus:ring-violet-500"
            />
            
            {/* Password Strength Indicator */}
            {password && (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-400">Password strength</span>
                  <span className={`text-sm font-medium ${passwordStrength.color}`}>
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      passwordStrength.score === 1 ? 'bg-red-500' :
                      passwordStrength.score === 2 ? 'bg-yellow-500' :
                      passwordStrength.score === 3 ? 'bg-blue-500' :
                      passwordStrength.score === 4 ? 'bg-green-500' : 'bg-slate-700'
                    }`}
                    style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                  />
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  Use 8+ characters with uppercase, lowercase, and numbers for best security
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Terms and Privacy */}
        <div className="text-sm text-slate-400">
          By creating an account, you agree to our{' '}
          <a href="#" className="text-violet-400 hover:text-violet-300">Terms of Service</a>
          {' '}and{' '}
          <a href="#" className="text-violet-400 hover:text-violet-300">Privacy Policy</a>
        </div>

        {/* Submit Button */}
        <Button 
          type="submit" 
          className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/25 transition-all duration-300" 
          disabled={loading}
          size="lg"
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
              Creating account...
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Create Account
            </div>
          )}
        </Button>

        {/* Divider */}
        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-slate-900 text-slate-400">Already have an account?</span>
          </div>
        </div>

        {/* Toggle to Login */}
        <button
          type="button"
          onClick={onToggleMode}
          className="w-full p-4 border-2 border-slate-600 text-slate-300 rounded-2xl hover:border-violet-500/50 hover:text-violet-300 hover:bg-violet-500/5 transition-all duration-300 font-medium"
        >
          Sign in instead
        </button>
      </form>

      {/* Benefits */}
      <div className="mt-8 space-y-3">
        <div className="text-center text-sm text-slate-500 mb-4">What you'll get:</div>
        {[
          { icon: '🧠', text: 'AI-powered career analysis' },
          { icon: '📊', text: 'Personalized recommendations' },
          { icon: '🚀', text: 'Career growth tracking' }
        ].map((benefit, index) => (
          <div key={index} className="flex items-center text-sm text-slate-400">
            <span className="mr-3 text-lg">{benefit.icon}</span>
            {benefit.text}
          </div>
        ))}
      </div>
    </div>
  )
}