import React from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
        {
          // Primary variant - matches your app's violet/indigo theme
          'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl hover:shadow-violet-500/25 focus:ring-violet-500 transform hover:-translate-y-0.5': variant === 'primary',
          
          // Secondary variant - dark theme compatible
          'bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 hover:border-slate-500 focus:ring-slate-500': variant === 'secondary',
          
          // Outline variant - adapts to current text color
          'border-2 border-current text-current hover:bg-current hover:text-white focus:ring-violet-500 bg-transparent': variant === 'outline',
          
          // Ghost variant - subtle hover state
          'text-current hover:bg-white/10 hover:bg-slate-800 focus:ring-slate-500 bg-transparent': variant === 'ghost',
          
          // Sizes
          'px-3 py-1.5 text-sm': size === 'sm',
          'px-4 py-2 text-base': size === 'md',
          'px-6 py-3 text-lg': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}