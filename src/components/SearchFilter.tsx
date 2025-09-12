import React, { useState, useMemo } from 'react'
import { Input } from './ui/Input'

interface SearchFilterProps {
  recommendations: any[]
  onFilteredResults: (results: any[]) => void
}

export function SearchFilter({ recommendations, onFilteredResults }: SearchFilterProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIndustry, setSelectedIndustry] = useState('')
  const [minMatchScore, setMinMatchScore] = useState(0)

  // Get unique industries from recommendations
  const industries = useMemo(() => {
    const uniqueIndustries = Array.from(new Set(recommendations.map(rec => rec.industry)))
    return uniqueIndustries.sort()
  }, [recommendations])

  // Filter recommendations based on criteria
  const filteredRecommendations = useMemo(() => {
    let filtered = recommendations

    // Search term filter
    if (searchTerm) {
      filtered = filtered.filter(rec =>
        rec.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.companyType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rec.skillsRequired.some((skill: string) => 
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Industry filter
    if (selectedIndustry) {
      filtered = filtered.filter(rec => rec.industry === selectedIndustry)
    }

    // Match score filter
    if (minMatchScore > 0) {
      filtered = filtered.filter(rec => rec.matchScore >= minMatchScore)
    }

    return filtered
  }, [recommendations, searchTerm, selectedIndustry, minMatchScore])

  // Notify parent component of filtered results
  React.useEffect(() => {
    onFilteredResults(filteredRecommendations)
  }, [filteredRecommendations, onFilteredResults])

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedIndustry('')
    setMinMatchScore(0)
  }

  const hasActiveFilters = searchTerm || selectedIndustry || minMatchScore > 0

  return (
    <div className="bg-slate-800/40 backdrop-blur-sm rounded-3xl p-6 border border-slate-700/50 mb-8">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Search Input */}
        <div className="flex-1">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search jobs, industries, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              theme="dark"
              className="pl-12"
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Industry Filter */}
        <div className="lg:w-64">
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-800/50 border border-slate-600 text-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 backdrop-blur-sm"
          >
            <option value="">All Industries</option>
            {industries.map((industry) => (
              <option key={industry} value={industry} className="bg-slate-800">
                {industry}
              </option>
            ))}
          </select>
        </div>

        {/* Match Score Filter */}
        <div className="lg:w-48">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">
              Min Match Score: {minMatchScore}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={minMatchScore}
              onChange={(e) => setMinMatchScore(Number(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, rgb(139, 92, 246) 0%, rgb(139, 92, 246) ${minMatchScore}%, rgb(71, 85, 105) ${minMatchScore}%, rgb(71, 85, 105) 100%)`
              }}
            />
          </div>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <div className="lg:w-32">
            <button
              onClick={clearFilters}
              className="w-full px-4 py-3 bg-slate-700/50 hover:bg-slate-600/50 border border-slate-600 text-slate-300 hover:text-white rounded-xl transition-all duration-200 text-sm font-medium"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {/* Results Summary */}
      <div className="mt-4 flex items-center justify-between text-sm">
        <div className="text-slate-400">
          Showing <span className="text-white font-medium">{filteredRecommendations.length}</span> of{' '}
          <span className="text-white font-medium">{recommendations.length}</span> recommendations
        </div>

        {hasActiveFilters && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
            <span className="text-violet-400 text-xs font-medium">Filters Applied</span>
          </div>
        )}
      </div>

      {/* Custom slider styles */}
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, rgb(139, 92, 246), rgb(99, 102, 241));
          border-radius: 50%;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, rgb(139, 92, 246), rgb(99, 102, 241));
          border-radius: 50%;
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </div>
  )
}