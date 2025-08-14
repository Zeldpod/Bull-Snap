// User and Authentication Types
export interface User {
  id: string;
  email: string;
  username?: string;
  avatar_url?: string;
  experience_level: 'beginner' | 'intermediate' | 'advanced';
  total_points: number;
  current_streak: number;
  longest_streak: number;
  total_snaps: number;
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: User | null;
  session: any | null;
  loading: boolean;
}

// Chart Analysis Types
export interface ChartSnap {
  id: string;
  user_id: string;
  image_url: string;
  image_metadata: any;
  detected_asset?: string;
  chart_type: 'candlestick' | 'line' | 'bar' | 'unknown';
  quality_score: number;
  created_at: string;
}

export interface SnapAnalysis {
  id: string;
  snap_id: string;
  analysis_data: AnalysisData;
  confidence_score: number;
  sentiment: 'bullish' | 'bearish' | 'neutral';
  key_patterns: string[];
  educational_tips: string[];
  risk_level: 'low' | 'medium' | 'high';
  user_feedback: -1 | 0 | 1; // thumbs down, none, thumbs up
  created_at: string;
}

export interface AnalysisData {
  asset_identification: {
    ticker_symbol?: string;
    chart_type: string;
    quality_assessment: string;
  };
  pattern_analysis: {
    patterns: string[];
    trends: string[];
    support_resistance: string[];
  };
  technical_indicators: {
    moving_averages?: string[];
    rsi_levels?: string[];
    volume_patterns?: string[];
  };
  educational_explanation: {
    summary: string;
    beginner_terms: string;
    risk_factors: string;
  };
  sentiment_confidence: {
    overall_sentiment: 'bullish' | 'bearish' | 'neutral';
    confidence_score: number;
    key_levels: string[];
  };
}

// Achievement and Gamification Types
export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_type: string;
  achievement_data: any;
  earned_at: string;
}

export interface DailyStats {
  id: string;
  user_id: string;
  stat_date: string;
  snaps_count: number;
  points_earned: number;
  patterns_learned: string[];
  created_at: string;
}

// Asset and Trending Types
export interface AssetPopularity {
  id: string;
  asset_symbol: string;
  asset_name?: string;
  snap_count: number;
  average_sentiment: number;
  last_snapped_at: string;
  created_at: string;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Snap: undefined;
  History: undefined;
  Trending: undefined;
  Profile: undefined;
};

// API Response Types
export interface DeepSeekResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export interface YahooFinanceResponse {
  quoteSummary: {
    result: Array<{
      price: {
        regularMarketPrice: {
          raw: number;
          fmt: string;
        };
        symbol: string;
      };
    }>;
  };
}

export interface NewsApiResponse {
  articles: Array<{
    title: string;
    description: string;
    url: string;
    publishedAt: string;
  }>;
}