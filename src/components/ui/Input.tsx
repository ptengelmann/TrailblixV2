import React, { forwardRef } from 'react'
import { clsx } from 'clsx'

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  error?: string
  theme?: 'light' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  helperText?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  theme,
  size = 'md',
  icon,
  iconPosition = 'left',
  helperText,
  className,
  id,
  ...props
}, ref) => {
  // Auto-detect dark theme from className context or explicit theme
  const isDark = theme === 'dark' || 
    (theme === undefined && (
      className?.includes('bg-slate') || 
      className?.includes('dark:') ||
      (typeof document !== 'undefined' && document.documentElement.classList.contains('dark'))
    ))

  // Generate unique ID if not provided
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
  const hasIcon = !!icon
  const hasError = !!error

  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className={clsx(
            'block font-medium mb-2 transition-colors',
            {
              'text-sm': size === 'sm',
              'text-base': size === 'md',
              'text-lg': size === 'lg',
            },
            isDark 
              ? hasError 
                ? 'text-red-400' 
                : 'text-slate-300' 
              : hasError 
                ? 'text-red-600' 
                : 'text-gray-700'
          )}
        >
          {label}
        </label>
      )}

      {/* Input Container */}
      <div className="relative">
        {/* Left Icon */}
        {hasIcon && iconPosition === 'left' && (
          <div className={clsx(
            'absolute inset-y-0 left-0 flex items-center pointer-events-none z-10',
            {
              'pl-3': size === 'sm',
              'pl-4': size === 'md' || size === 'lg',
            }
          )}>
            <div className={clsx(
              'transition-colors',
              isDark 
                ? hasError 
                  ? 'text-red-400' 
                  : 'text-slate-400' 
                : hasError 
                  ? 'text-red-500' 
                  : 'text-gray-400'
            )}>
              {icon}
            </div>
          </div>
        )}

        {/* Input Field */}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'w-full rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
            // Size variants
            {
              'px-3 py-2 text-sm': size === 'sm',
              'px-4 py-3 text-base': size === 'md',
              'px-5 py-4 text-lg': size === 'lg',
            },
            // Icon padding adjustments
            hasIcon && iconPosition === 'left' && {
              'pl-9': size === 'sm',
              'pl-11': size === 'md',
              'pl-12': size === 'lg',
            },
            hasIcon && iconPosition === 'right' && {
              'pr-9': size === 'sm',
              'pr-11': size === 'md',
              'pr-12': size === 'lg',
            },
            // Theme and state variants
            isDark ? {
              // Dark theme styles
              'bg-slate-800/80 border border-slate-600 text-white placeholder-slate-400 backdrop-blur-sm': !hasError,
              'focus:ring-violet-500 focus:border-violet-500 hover:border-slate-500': !hasError,
              'bg-slate-800/80 border border-red-500 text-white placeholder-slate-400 backdrop-blur-sm': hasError,
              'focus:ring-red-500 focus:border-red-500': hasError,
            } : {
              // Light theme styles  
              'bg-white border border-gray-300 text-gray-900 placeholder-gray-500': !hasError,
              'focus:ring-violet-500 focus:border-violet-500 hover:border-gray-400': !hasError,
              'bg-white border border-red-500 text-gray-900 placeholder-gray-500': hasError,
              'focus:ring-red-500 focus:border-red-500': hasError,
            },
            className
          )}
          style={{
            // Ensure text color in dark mode
            ...(isDark && { color: '#ffffff !important' }),
            ...((props as any).style || {}),
          }}
          {...props}
        />

        {/* Right Icon */}
        {hasIcon && iconPosition === 'right' && (
          <div className={clsx(
            'absolute inset-y-0 right-0 flex items-center pointer-events-none',
            {
              'pr-3': size === 'sm',
              'pr-4': size === 'md' || size === 'lg',
            }
          )}>
            <div className={clsx(
              'transition-colors',
              isDark 
                ? hasError 
                  ? 'text-red-400' 
                  : 'text-slate-400' 
                : hasError 
                  ? 'text-red-500' 
                  : 'text-gray-400'
            )}>
              {icon}
            </div>
          </div>
        )}
      </div>

      {/* Helper Text / Error Message */}
      {(error || helperText) && (
        <div className="mt-2 space-y-1">
          {error && (
            <p className={clsx(
              'text-sm font-medium flex items-start',
              isDark ? 'text-red-400' : 'text-red-600'
            )}>
              <svg 
                className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path 
                  fillRule="evenodd" 
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" 
                  clipRule="evenodd" 
                />
              </svg>
              {error}
            </p>
          )}
          {helperText && !error && (
            <p className={clsx(
              'text-sm',
              isDark ? 'text-slate-400' : 'text-gray-500'
            )}>
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  )
})

Input.displayName = 'Input'

// Export with additional utility types
export type InputVariant = 'default' | 'error'
export type InputSize = 'sm' | 'md' | 'lg'
export type InputTheme = 'light' | 'dark'