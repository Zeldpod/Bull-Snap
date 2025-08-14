# Bull Snap Context Engineering Setup

A comprehensive context engineering configuration for building Bull Snap - an AI-powered chart analysis app for beginner-to-intermediate stock and crypto traders.

> **Context Engineering ensures your AI coding assistant has all the information needed to build Bull Snap successfully.**

## 🎯 What We're Building

**Bull Snap** is a mobile-first AI chart analysis app that transforms complex trading charts into simple, educational insights. Our friendly ghost mascot helps beginners understand market patterns without the intimidation factor.

### Key Features
- Snap photos of any trading chart for instant AI analysis
- Educational pattern recognition and technical indicator explanations
- Real-time price data and relevant news integration
- Gamified learning with streaks, achievements, and progress tracking
- Trending assets leaderboard and community discovery
- Beautiful, premium UI that builds trust and engagement

### Tech Stack
- **Frontend**: React Native + Expo for rapid mobile development
- **Backend**: Supabase (auth, database, storage)
- **AI**: DeepSeek API (cost-effective, high-quality analysis)
- **Finance APIs**: Yahoo Finance + Alpha Vantage for market data
- **News**: NewsAPI for relevant market context
- **State**: React Context + AsyncStorage

## 🚀 Quick Start

```bash
# 1. Set up your Bull Snap project
mkdir bullsnap-mvp
cd bullsnap-mvp

# 2. Initialize Expo React Native project
npx create-expo-app BullSnap --template blank-typescript

# 3. Copy this context engineering setup
# Place CLAUDE.md, INITIAL.md, and examples/ folder in your project root

# 4. Install core dependencies
npx expo install @react-navigation/native @react-navigation/stack
npx expo install @supabase/supabase-js expo-image-picker
npx expo install @react-native-async-storage/async-storage

# 5. Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# 6. Start development
npx expo start
```

## 📁 Project Structure

```
bullsnap-mvp/
├── .expo/                      # Expo configuration
├── assets/                     # Images, icons, splash screens
├── examples/                   # Critical code patterns and examples
│   ├── README.md
│   ├── react-native/
│   ├── supabase/
│   ├── ai-integration/
│   ├── chart-capture/
│   ├── finance-apis/
│   ├── gamification/
│   ├── analysis-display/
│   └── trending-system/
├── src/                        # React Native app source
│   ├── components/
│   │   ├── AnalysisCard.tsx
│   │   ├── ChartOverlay.tsx
│   │   ├── GhostMascot.tsx
│   │   └── TrendingAsset.tsx
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── CameraScreen.tsx
│   │   ├── AnalysisScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   └── TrendingScreen.tsx
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   └── TabNavigator.tsx
│   ├── services/
│   │   ├── supabase.ts
│   │   ├── deepseek.ts
│   │   ├── yahooFinance.ts
│   │   └── newsApi.ts
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   ├── UserStatsContext.tsx
│   │   └── AnalysisContext.tsx
│   ├── utils/
│   │   ├── imageProcessing.ts
│   │   ├── chartAnalysis.ts
│   │   └── formatters.ts
│   ├── constants/
│   │   ├── Colors.ts
│   │   ├── Config.ts
│   │   └── Patterns.ts
│   └── types/
│       ├── Analysis.ts
│       ├── User.ts
│       └── Chart.ts
├── CLAUDE.md                   # AI assistant project rules
├── INITIAL.md                  # Feature requirements
├── .env.example               # Environment variables template
├── app.json                   # Expo configuration
├── package.json
└── README.md                  # This file
```

## 🔧 Environment Setup

Create `.env` file with:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# DeepSeek AI Configuration
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_API_URL=https://api.deepseek.com/v1/chat/completions

# Financial Data APIs
YAHOO_FINANCE_API_KEY=your_yahoo_finance_key
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key

# News API
NEWS_API_KEY=your_news_api_key

# App Configuration
EXPO_PUBLIC_APP_ENV=development
EXPO_PUBLIC_APP_VERSION=1.0.0
```

## 📊 Database Schema

### Supabase Tables Required

```sql
-- User profiles with learning progress
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  username TEXT UNIQUE,
  avatar_url TEXT,
  experience_level TEXT DEFAULT 'beginner' CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  total_points INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_snaps INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  PRIMARY KEY (id)
);

-- Chart snapshots and metadata
CREATE TABLE chart_snaps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_metadata JSONB DEFAULT '{}',
  detected_asset TEXT,
  chart_type TEXT CHECK (chart_type IN ('candlestick', 'line', 'bar', 'unknown')),
  quality_score REAL DEFAULT 0.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- AI analysis results
CREATE TABLE snap_analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  snap_id UUID REFERENCES chart_snaps(id) ON DELETE CASCADE,
  analysis_data JSONB NOT NULL,
  confidence_score REAL DEFAULT 0.0,
  sentiment TEXT CHECK (sentiment IN ('bullish', 'bearish', 'neutral')),
  key_patterns TEXT[],
  educational_tips TEXT[],
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')),
  user_feedback INTEGER CHECK (user_feedback IN (-1, 0, 1)), -- thumbs down, none, thumbs up
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- User achievement tracking
CREATE TABLE user_achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL,
  achievement_data JSONB DEFAULT '{}',
  earned_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(user_id, achievement_type)
);

-- Asset popularity tracking
CREATE TABLE asset_popularity (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  asset_symbol TEXT NOT NULL,
  asset_name TEXT,
  snap_count INTEGER DEFAULT 1,
  average_sentiment REAL DEFAULT 0.0,
  last_snapped_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(asset_symbol)
);

-- Daily user stats for streaks and engagement
CREATE TABLE daily_stats (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  stat_date DATE NOT NULL,
  snaps_count INTEGER DEFAULT 0,
  points_earned INTEGER DEFAULT 0,
  patterns_learned TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(user_id, stat_date)
);

-- Row Level Security Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_snaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE snap_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_stats ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view own snaps" ON chart_snaps FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own snaps" ON chart_snaps FOR INSERT WITH CHECK (auth.uid() = user_id);
-- Add similar policies for other tables...
```

## 🎨 Key Design Principles

### Mobile-First Chart Analysis
- Optimized camera interface with crop guides for chart framing
- One-handed operation with thumb-friendly touch targets
- Fast image processing and AI analysis workflow
- Smooth transitions between capture, analysis, and results

### Educational Gamification
- Points for learning, not for trading success
- Achievement system based on pattern recognition knowledge
- Streak tracking for consistent learning engagement
- Progress visualization that motivates continued learning

### Premium Mobile Experience
- Ghost mascot that guides users through features
- Smooth animations and micro-interactions
- Professional color scheme that builds trust
- Clean, uncluttered interface focused on core actions

### Beginner-Friendly Education
- Jargon-free explanations of technical concepts
- Progressive learning that builds on previous knowledge
- Visual overlays that highlight important chart areas
- Contextual tips and definitions throughout the app

## 🤖 AI Integration Details

### DeepSeek Chart Analysis Configuration
```javascript
const CHART_ANALYSIS_PROMPT = `You are Bull Snap, an educational chart analysis assistant for beginner traders.

Analyze this trading chart image and provide a structured response with:

1. ASSET IDENTIFICATION
   - Extract ticker symbol if visible in the chart
   - Identify chart type (candlestick, line, bar)
   - Assess image quality and readability

2. PATTERN ANALYSIS
   - Identify key chart patterns (triangles, flags, support/resistance)
   - Recognize candlestick formations (hammer, doji, engulfing)
   - Analyze trend direction and strength

3. TECHNICAL INDICATORS
   - Moving averages if visible
   - RSI levels and interpretation
   - Volume patterns if present

4. EDUCATIONAL EXPLANATION
   - Explain identified patterns in beginner terms
   - Provide context about what these patterns typically mean
   - Include risk factors and what beginners should know

5. SENTIMENT & CONFIDENCE
   - Overall bullish/bearish/neutral assessment
   - Confidence score (0-100) for the analysis
   - Key levels to watch (support/resistance)

CRITICAL: This is educational only. Never provide trading advice or buy/sell recommendations.
Always encourage users to do their own research and never risk more than they can afford to lose.

Format response as structured JSON with clear categories for easy mobile display.`;

const analyzeChart = async (imageUri, userLevel = 'beginner') => {
  // Implementation with proper error handling, retry logic, and response parsing
};
```

## 📱 Development Phases

### Phase 1: Core Foundation (Build Steps 1-3)
1. **Chart Capture System**: Camera integration with crop guides and quality validation
2. **Basic AI Analysis**: DeepSeek integration with educational chart analysis
3. **Analysis Display**: Results screen with visual overlays and explanations

### Phase 2: Data Integration (Build Steps 4-6)
4. **Real-Time Prices**: Yahoo Finance API integration for current asset prices
5. **News Context**: NewsAPI integration for relevant market news
6. **Analysis History**: Save and display previous chart analyses with search

### Phase 3: Gamification (Build Steps 7-9)
7. **User Progress System**: Points, streaks, and achievement tracking
8.# Bull-Snap
# Bull-Snap
