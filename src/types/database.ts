// src/types/database.ts - Updated Types for New Schema

export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'executive'
export type CareerIntent = 
  | 'explore_options'      // New to career planning
  | 'current_role_growth'  // Improve in current position  
  | 'career_transition'    // Switch industries/roles
  | 'next_level_up'       // Promotion/advancement
  | 'skill_mastery'       // Focus on specific skills
  | 'entrepreneurship'    // Start own business
  | 'return_to_work'      // Re-entering workforce

export type AssessmentType = 'personality' | 'skills' | 'values' | 'interests'
export type RecommendationType = 'current_role_improvement' | 'career_change' | 'advancement' | 'skill_development' | 'entrepreneurship'
export type DifficultyLevel = 'easy' | 'moderate' | 'challenging'
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'
export type StepType = 'course' | 'certification' | 'project' | 'reading' | 'practice' | 'networking'
export type AchievementType = 'profile' | 'assessment' | 'learning' | 'career' | 'community'
export type WorkEnvironment = 'remote' | 'hybrid' | 'onsite' | 'flexible'
export type Availability = 'full_time' | 'part_time' | 'contract' | 'consulting'
export type MarketTiming = 'excellent' | 'good' | 'average' | 'poor'
export type CompetitionLevel = 'low' | 'moderate' | 'high'
export type HiringUrgency = 'urgent' | 'normal' | 'slow'

// Enhanced utility types
export interface SalaryRange {
  min: number
  max: number
  currency?: string
  marketTrend?: 'rising' | 'stable' | 'declining'
}

export interface LearningPath {
  courses?: string[]
  certifications?: string[]
  timeline?: string
  estimatedDuration?: string
  resources?: Record<string, any>
  difficulty?: SkillLevel
  prerequisites?: string[]
}

export interface AssessmentResults {
  type: AssessmentType
  scores: Record<string, number>
  timestamp: string
  totalQuestions: number
  completionRate: number
  insights?: string[]
  strengths?: string[]
  developmentAreas?: string[]
}

export interface Achievement {
  id: string
  type: AchievementType
  title: string
  description: string
  points: number
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
  category?: string
  iconUrl?: string
  unlockedAt?: string
}

export interface SkillProgress {
  skillName: string
  currentLevel: SkillLevel
  progress: number // 0-100
  lastUpdated: string
  certificates?: string[]
  projects?: string[]
  totalHours?: number
  coursesCompleted?: number
  projectsCompleted?: number
}

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          user_id: string
          // Basic profile information - FIXED field names
          current_role_title?: string
          job_title?: string
          experience_level: ExperienceLevel
          industry?: string
          location?: string
          skills: string[]
          career_goals?: string
          salary_expectations?: number
          
          // Enhanced career intent system
          career_intent: CareerIntent
          intent_answers: Record<string, string>
          current_job_satisfaction: number
          specific_challenges: string[]
          target_timeframe?: string
          career_priorities: string[]
          
          // Work preferences
          preferred_work_environment?: WorkEnvironment
          availability: Availability
          relocation_willingness: boolean
          certifications: string[]
          languages: string[]
          portfolio_url?: string
          linkedin_url?: string
          
          // Profile completion tracking
          profile_completion_score: number
          onboarding_completed: boolean
          last_active: string
          
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          current_role_title?: string
          job_title?: string
          experience_level?: ExperienceLevel
          industry?: string
          location?: string
          skills?: string[]
          career_goals?: string
          salary_expectations?: number
          career_intent?: CareerIntent
          intent_answers?: Record<string, string>
          current_job_satisfaction?: number
          specific_challenges?: string[]
          target_timeframe?: string
          career_priorities?: string[]
          preferred_work_environment?: WorkEnvironment
          availability?: Availability
          relocation_willingness?: boolean
          certifications?: string[]
          languages?: string[]
          portfolio_url?: string
          linkedin_url?: string
          profile_completion_score?: number
          onboarding_completed?: boolean
          last_active?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          current_role_title?: string
          job_title?: string
          experience_level?: ExperienceLevel
          industry?: string
          location?: string
          skills?: string[]
          career_goals?: string
          salary_expectations?: number
          career_intent?: CareerIntent
          intent_answers?: Record<string, string>
          current_job_satisfaction?: number
          specific_challenges?: string[]
          target_timeframe?: string
          career_priorities?: string[]
          preferred_work_environment?: WorkEnvironment
          availability?: Availability
          relocation_willingness?: boolean
          certifications?: string[]
          languages?: string[]
          portfolio_url?: string
          linkedin_url?: string
          profile_completion_score?: number
          onboarding_completed?: boolean
          last_active?: string
          updated_at?: string
        }
      }

      career_recommendations: {
        Row: {
          id: string
          user_id: string
          job_title: string
          company_type: string
          industry: string
          skills_required: string[]
          skills_to_develop: string[]
          match_score: number
          salary_range: SalaryRange
          growth_potential: number
          market_demand: number
          reasoning: string
          learning_path?: LearningPath
          
          // Enhanced recommendation fields
          recommendation_type: RecommendationType
          career_intent_alignment: CareerIntent[]
          action_steps: string[]
          time_commitment?: string
          difficulty_level: DifficultyLevel
          priority_score: number
          location_match: boolean
          remote_friendly: boolean
          
          // Market intelligence
          market_timing: MarketTiming
          competition_level: CompetitionLevel
          hiring_urgency: HiringUrgency
          
          // AI metadata
          ai_confidence: number
          model_version: string
          generation_method: string
          
          // User interaction
          is_bookmarked: boolean
          user_rating?: number
          user_notes?: string
          applied_at?: string
          
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          job_title: string
          company_type: string
          industry: string
          skills_required?: string[]
          skills_to_develop?: string[]
          match_score: number
          salary_range: SalaryRange
          growth_potential?: number
          market_demand?: number
          reasoning: string
          learning_path?: LearningPath
          recommendation_type?: RecommendationType
          career_intent_alignment?: CareerIntent[]
          action_steps?: string[]
          time_commitment?: string
          difficulty_level?: DifficultyLevel
          priority_score?: number
          location_match?: boolean
          remote_friendly?: boolean
          market_timing?: MarketTiming
          competition_level?: CompetitionLevel
          hiring_urgency?: HiringUrgency
          ai_confidence?: number
          model_version?: string
          generation_method?: string
          is_bookmarked?: boolean
          user_rating?: number
          user_notes?: string
          applied_at?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          job_title?: string
          company_type?: string
          industry?: string
          skills_required?: string[]
          skills_to_develop?: string[]
          match_score?: number
          salary_range?: SalaryRange
          growth_potential?: number
          market_demand?: number
          reasoning?: string
          learning_path?: LearningPath
          recommendation_type?: RecommendationType
          career_intent_alignment?: CareerIntent[]
          action_steps?: string[]
          time_commitment?: string
          difficulty_level?: DifficultyLevel
          priority_score?: number
          location_match?: boolean
          remote_friendly?: boolean
          market_timing?: MarketTiming
          competition_level?: CompetitionLevel
          hiring_urgency?: HiringUrgency
          ai_confidence?: number
          model_version?: string
          generation_method?: string
          is_bookmarked?: boolean
          user_rating?: number
          user_notes?: string
          applied_at?: string
          updated_at?: string
        }
      }

      learning_paths: {
        Row: {
          id: string
          user_id: string
          title: string
          description?: string
          career_intent: CareerIntent
          target_skills: string[]
          estimated_duration?: string
          difficulty_level: SkillLevel
          prerequisite_skills: string[]
          target_roles: string[]
          completion_rate: number
          is_active: boolean
          is_favorite: boolean
          tags: string[]
          total_points: number
          milestones: Record<string, any>[]
          certificates_earned: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string
          career_intent: CareerIntent
          target_skills?: string[]
          estimated_duration?: string
          difficulty_level?: SkillLevel
          prerequisite_skills?: string[]
          target_roles?: string[]
          completion_rate?: number
          is_active?: boolean
          is_favorite?: boolean
          tags?: string[]
          total_points?: number
          milestones?: Record<string, any>[]
          certificates_earned?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          career_intent?: CareerIntent
          target_skills?: string[]
          estimated_duration?: string
          difficulty_level?: SkillLevel
          prerequisite_skills?: string[]
          target_roles?: string[]
          completion_rate?: number
          is_active?: boolean
          is_favorite?: boolean
          tags?: string[]
          total_points?: number
          milestones?: Record<string, any>[]
          certificates_earned?: string[]
          updated_at?: string
        }
      }

      learning_steps: {
        Row: {
          id: string
          learning_path_id: string
          title: string
          description?: string
          step_order: number
          step_type: StepType
          duration?: string
          difficulty: SkillLevel
          skills: string[]
          resources: Record<string, any>
          prerequisites: string[]
          points_value: number
          external_url?: string
          cost: number
          provider?: string
          video_url?: string
          article_urls: string[]
          is_completed: boolean
          completion_date?: string
          user_rating?: number
          user_notes?: string
          created_at: string
        }
        Insert: {
          id?: string
          learning_path_id: string
          title: string
          description?: string
          step_order: number
          step_type: StepType
          duration?: string
          difficulty?: SkillLevel
          skills?: string[]
          resources?: Record<string, any>
          prerequisites?: string[]
          points_value?: number
          external_url?: string
          cost?: number
          provider?: string
          video_url?: string
          article_urls?: string[]
          is_completed?: boolean
          completion_date?: string
          user_rating?: number
          user_notes?: string
          created_at?: string
        }
        Update: {
          id?: string
          learning_path_id?: string
          title?: string
          description?: string
          step_order?: number
          step_type?: StepType
          duration?: string
          difficulty?: SkillLevel
          skills?: string[]
          resources?: Record<string, any>
          prerequisites?: string[]
          points_value?: number
          external_url?: string
          cost?: number
          provider?: string
          video_url?: string
          article_urls?: string[]
          is_completed?: boolean
          completion_date?: string
          user_rating?: number
          user_notes?: string
        }
      }

      user_achievements: {
        Row: {
          id: string
          user_id: string
          achievement_type: AchievementType
          title: string
          description: string
          points: number
          icon_url?: string
          rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
          category?: string
          unlock_criteria?: Record<string, any>
          unlocked_at: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          achievement_type: AchievementType
          title: string
          description: string
          points?: number
          icon_url?: string
          rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
          category?: string
          unlock_criteria?: Record<string, any>
          unlocked_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          achievement_type?: AchievementType
          title?: string
          description?: string
          points?: number
          icon_url?: string
          rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
          category?: string
          unlock_criteria?: Record<string, any>
          unlocked_at?: string
        }
      }

      skill_progress: {
        Row: {
          id: string
          user_id: string
          skill_name: string
          current_level: SkillLevel
          progress: number
          total_hours: number
          courses_completed: number
          projects_completed: number
          certificates_earned: string[]
          skill_category?: string
          market_demand_score: number
          last_practiced?: string
          last_updated: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          skill_name: string
          current_level?: SkillLevel
          progress?: number
          total_hours?: number
          courses_completed?: number
          projects_completed?: number
          certificates_earned?: string[]
          skill_category?: string
          market_demand_score?: number
          last_practiced?: string
          last_updated?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          skill_name?: string
          current_level?: SkillLevel
          progress?: number
          total_hours?: number
          courses_completed?: number
          projects_completed?: number
          certificates_earned?: string[]
          skill_category?: string
          market_demand_score?: number
          last_practiced?: string
          last_updated?: string
        }
      }

      assessments: {
        Row: {
          id: string
          user_id: string
          assessment_type: AssessmentType
          questions: Record<string, any>[]
          responses: Record<string, any>[]
          results?: AssessmentResults
          version: string
          time_taken_minutes?: number
          confidence_score?: number
          insights: string[]
          recommended_actions: string[]
          completed_at?: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          assessment_type: AssessmentType
          questions: Record<string, any>[]
          responses?: Record<string, any>[]
          results?: AssessmentResults
          version?: string
          time_taken_minutes?: number
          confidence_score?: number
          insights?: string[]
          recommended_actions?: string[]
          completed_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          assessment_type?: AssessmentType
          questions?: Record<string, any>[]
          responses?: Record<string, any>[]
          results?: AssessmentResults
          version?: string
          time_taken_minutes?: number
          confidence_score?: number
          insights?: string[]
          recommended_actions?: string[]
          completed_at?: string
        }
      }

      job_market_data: {
        Row: {
          id: string
          job_title: string
          industry: string
          skills_required: string[]
          avg_salary: number
          demand_score: number
          growth_rate: number
          locations: string[]
          remote_percentage: number
          company_size_distribution: Record<string, number>
          seniority_levels: Record<string, number>
          top_employers: string[]
          trending_skills: string[]
          market_saturation: CompetitionLevel
          hiring_velocity: string
          salary_trend: string
          data_source: string
          scraped_at: string
          created_at: string
        }
        Insert: {
          id?: string
          job_title: string
          industry: string
          skills_required?: string[]
          avg_salary: number
          demand_score?: number
          growth_rate?: number
          locations?: string[]
          remote_percentage?: number
          company_size_distribution?: Record<string, number>
          seniority_levels?: Record<string, number>
          top_employers?: string[]
          trending_skills?: string[]
          market_saturation?: CompetitionLevel
          hiring_velocity?: string
          salary_trend?: string
          data_source: string
          scraped_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          job_title?: string
          industry?: string
          skills_required?: string[]
          avg_salary?: number
          demand_score?: number
          growth_rate?: number
          locations?: string[]
          remote_percentage?: number
          company_size_distribution?: Record<string, number>
          seniority_levels?: Record<string, number>
          top_employers?: string[]
          trending_skills?: string[]
          market_saturation?: CompetitionLevel
          hiring_velocity?: string
          salary_trend?: string
          data_source?: string
          scraped_at?: string
        }
      }

      user_preferences: {
        Row: {
          id: string
          user_id: string
          email_notifications: boolean
          push_notifications: boolean
          weekly_insights: boolean
          recommendation_frequency: 'daily' | 'weekly' | 'monthly'
          privacy_level: 'public' | 'private' | 'connections_only'
          theme_preference: 'light' | 'dark' | 'system'
          language: string
          timezone: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          email_notifications?: boolean
          push_notifications?: boolean
          weekly_insights?: boolean
          recommendation_frequency?: 'daily' | 'weekly' | 'monthly'
          privacy_level?: 'public' | 'private' | 'connections_only'
          theme_preference?: 'light' | 'dark' | 'system'
          language?: string
          timezone?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          email_notifications?: boolean
          push_notifications?: boolean
          weekly_insights?: boolean
          recommendation_frequency?: 'daily' | 'weekly' | 'monthly'
          privacy_level?: 'public' | 'private' | 'connections_only'
          theme_preference?: 'light' | 'dark' | 'system'
          language?: string
          timezone?: string
          updated_at?: string
        }
      }
    }
    
    Views: {
      user_dashboard_stats: {
        Row: {
          user_id: string
          profile_completion: number
          assessments_completed: number
          recommendations_count: number
          learning_paths_active: number
          total_skills: number
          achievements_unlocked: number
          total_points: number
          last_active: string
        }
      }
    }
    
    Functions: {
      calculate_profile_completion: {
        Args: {
          user_id_param: string
        }
        Returns: number
      }
      
      award_achievement: {
        Args: {
          user_id_param: string
          achievement_type_param: AchievementType
          title_param: string
          description_param: string
          points_param: number
        }
        Returns: string
      }
    }
  }
}

// Enhanced utility types for better development experience
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Inserts<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Updates<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Specific table types for common usage
export type UserProfile = Tables<'user_profiles'>
export type CareerRecommendation = Tables<'career_recommendations'>
export type Assessment = Tables<'assessments'>
export type LearningPathType = Tables<'learning_paths'>
export type LearningStep = Tables<'learning_steps'>
export type UserAchievement = Tables<'user_achievements'>
export type UserSkillProgress = Tables<'skill_progress'>
export type JobMarketData = Tables<'job_market_data'>
export type UserPreferences = Tables<'user_preferences'>

// API response types
export interface APIResponse<T = any> {
  data?: T
  error?: string
  message?: string
  timestamp?: string
  metadata?: Record<string, any>
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Enhanced search and filter types
export interface RecommendationFilters {
  careerIntents?: CareerIntent[]
  industries?: string[]
  minSalary?: number
  maxSalary?: number
  minMatchScore?: number
  skills?: string[]
  locations?: string[]
  remote?: boolean
  difficultyLevels?: DifficultyLevel[]
  marketTiming?: MarketTiming[]
}

export interface AssessmentFilters {
  types?: AssessmentType[]
  completed?: boolean
  dateRange?: {
    start: string
    end: string
  }
}

// Gamification types
export interface UserStats {
  totalPoints: number
  achievementsUnlocked: number
  learningStreak: number
  skillsInProgress: number
  coursesCompleted: number
  profileCompletion: number
}

export interface LeaderboardEntry {
  userId: string
  userName: string
  totalPoints: number
  achievementsCount: number
  rank: number
}

// Enhanced career input for AI recommendations
export interface CareerRecommendationInput {
  currentRoleTitle?: string
  experienceLevel: ExperienceLevel
  industry?: string
  skills: string[]
  careerGoals?: string
  salaryExpectations?: number
  location?: string
  careerIntent: CareerIntent
  intentAnswers?: Record<string, string>
  currentJobSatisfaction?: number
  specificChallenges?: string[]
  careerPriorities?: string[]
  preferences?: {
    remote?: boolean
    relocation?: boolean
    workEnvironment?: WorkEnvironment
    availability?: Availability
  }
}