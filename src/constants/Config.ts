export const Config = {
  // App Information
  appName: 'Bull Snap',
  appVersion: '1.0.0',
  appDescription: 'AI-powered chart analysis for beginner traders',
  
  // API Configuration
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    maxTokens: 1000,
    temperature: 0.7,
  },
  
  yahooFinance: {
    baseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart',
    rapidApiKey: process.env.YAHOO_FINANCE_API_KEY,
  },
  
  newsApi: {
    baseUrl: 'https://newsapi.org/v2',
    apiKey: process.env.NEWS_API_KEY,
  },
  
  // Supabase Configuration
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  },
  
  // Image Processing
  image: {
    maxWidth: 1024,
    maxHeight: 1024,
    quality: 0.8,
    format: 'jpeg',
  },
  
  // Analysis Settings
  analysis: {
    maxProcessingTime: 10000, // 10 seconds
    minImageQuality: 0.6,
    maxRetries: 3,
  },
  
  // Gamification Settings
  gamification: {
    pointsPerSnap: 10,
    streakBonus: 5,
    maxDailyPoints: 100,
    achievementThresholds: {
      firstSnap: 1,
      fiveDayStreak: 5,
      tenSnaps: 10,
      patternExpert: 25,
    },
  },
  
  // UI Constants
  ui: {
    borderRadius: 12,
    buttonHeight: 48,
    inputHeight: 44,
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
    animation: {
      duration: 300,
      easing: 'ease-in-out',
    },
  },
  
  // Chart Analysis Patterns
  patterns: {
    candlestick: [
      'hammer',
      'doji',
      'engulfing',
      'morning_star',
      'evening_star',
      'shooting_star',
      'hanging_man',
    ],
    trend: [
      'uptrend',
      'downtrend',
      'sideways',
      'consolidation',
      'breakout',
      'breakdown',
    ],
    support_resistance: [
      'support_level',
      'resistance_level',
      'trendline',
      'channel',
      'triangle',
      'flag',
      'pennant',
    ],
  },
  
  // Educational Content
  education: {
    experienceLevels: ['beginner', 'intermediate', 'advanced'],
    riskLevels: ['low', 'medium', 'high'],
    chartTypes: ['candlestick', 'line', 'bar', 'area', 'volume'],
    timeframes: ['1m', '5m', '15m', '1h', '4h', '1d', '1w', '1M'],
  },
  
  // Error Messages
  errors: {
    network: 'Network error. Please check your connection.',
    imageQuality: 'Image quality too low. Please try a clearer screenshot.',
    analysisFailed: 'Analysis failed. Please try again.',
    uploadFailed: 'Upload failed. Please check your connection.',
    authFailed: 'Authentication failed. Please try again.',
    generic: 'Something went wrong. Please try again.',
  },
  
  // Success Messages
  success: {
    snapUploaded: 'Chart uploaded successfully!',
    analysisComplete: 'Analysis complete!',
    pointsEarned: 'Points earned!',
    streakUpdated: 'Streak updated!',
    achievementUnlocked: 'Achievement unlocked!',
  },
} as const;