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
8. **Trending Assets**: Leaderboard of most-analyzed charts and popular patterns
9. **Achievement System**: Badges for learning milestones and pattern recognition

### Phase 4: Polish & Launch (Build Steps 10-12)
10. **Advanced Analysis**: Multi-pattern recognition and confidence scoring
11. **Social Features**: Community trending charts and educational content
12. **Performance Optimization**: Image processing, caching, and mobile polish

## ⚠️ Critical Success Factors

### Technical Requirements
- Chart analysis must complete within 5 seconds
- Support for various chart types from different trading platforms
- Reliable image quality validation and user guidance
- Proper offline support for viewing previous analyses
- Smooth camera integration with crop guides and quality feedback
- Efficient image compression and storage management

### User Experience Requirements
- Intuitive chart capture flow with visual guidance
- Educational explanations that build trading knowledge progressively
- Engaging gamification that doesn't promote risky trading behavior
- Clear visual indicators for analysis confidence and sentiment
- Seamless navigation between capture, analysis, and learning features

### Business Logic Requirements
- Accurate pattern recognition with educational context
- Real-time price data integration with news relevance
- Community features that promote learning over speculation
- Analytics tracking for user engagement and learning progress
- Scalable backend architecture for growing user base

## 🧪 Testing Strategy

### Chart Analysis Testing
- Test with various chart types (candlestick, line, bar charts)
- Validate analysis accuracy across different timeframes
- Test image quality validation and user guidance systems
- Verify AI responses are educational and disclaimer-appropriate
- Test with charts from popular trading platforms (TradingView, Binance, etc.)

### Mobile Experience Testing
- Camera functionality on various device types and lighting conditions
- Performance testing on mid-range Android and iOS devices
- Touch interface responsiveness and gesture handling
- Network connectivity scenarios (slow 3G, offline mode)
- Battery usage optimization during camera and AI operations

### User Flow Testing
- Onboarding experience for trading beginners
- Complete chart analysis workflow from capture to learning
- Achievement and streak tracking accuracy
- Social features and trending asset discovery
- Error scenarios and recovery paths

## 🆘 Common Issues & Solutions

### Development Issues
- **"AI analysis not educational enough"**: Refine DeepSeek prompts with more educational focus
- **"Camera not working properly"**: Check expo-image-picker permissions and configuration
- **"Image quality too poor for analysis"**: Implement better validation and user guidance
- **"Analysis taking too long"**: Optimize image compression and AI prompt efficiency

### Performance Issues
- **"App crashes during image processing"**: Implement proper memory management and image resizing
- **"Slow loading of analysis history"**: Add pagination and lazy loading for large datasets
- **"Camera preview laggy"**: Optimize camera configuration and reduce background processing

### User Experience Issues
- **"Users not understanding analysis results"**: Add more visual guides and simplified explanations
- **"Low engagement with educational content"**: Improve gamification and progress visualization
- **"Users taking poor quality chart screenshots"**: Better onboarding and real-time guidance

## 🚀 Deployment Preparation

### Pre-Launch Checklist
- [ ] All environment variables configured for production
- [ ] Supabase RLS policies tested and secured
- [ ] AI API rate limiting and error handling implemented
- [ ] Image storage and optimization pipeline working
- [ ] Analytics tracking and user feedback systems active
- [ ] App store assets and descriptions prepared
- [ ] Privacy policy and terms of service completed
- [ ] Performance optimization and battery usage validated

### App Store Optimization
- **Keywords**: chart analysis, trading education, stock patterns, crypto charts
- **Screenshots**: Showcase chart capture, AI analysis, and learning features
- **Description**: Focus on educational value and beginner-friendly approach
- **Category**: Finance (Education subcategory if available)

## 🎯 Key Metrics & KPIs

### User Engagement
- **Daily Active Users**: Target >1,000 within 3 months
- **Session Duration**: Target 5+ minutes average
- **Chart Analysis Completion Rate**: Target >90%
- **Return Rate**: Target >50% within 7 days

### Educational Impact
- **Analysis Satisfaction**: Target >85% positive feedback (thumbs up)
- **Pattern Recognition Improvement**: Track user learning progression
- **Educational Content Engagement**: Time spent reading explanations
- **Achievement Unlock Rate**: Measure learning milestone completion

### Technical Performance
- **Analysis Response Time**: Target <5 seconds average
- **Image Processing Success Rate**: Target >95%
- **App Crash Rate**: Target <1% of sessions
- **API Uptime**: Target >99.5% availability

## 📚 Additional Resources

### Technical Documentation
- [React Native Documentation](https://reactnavigation.org/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [Supabase React Native Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-react-native)
- [DeepSeek API Documentation](https://api-docs.deepseek.com/)

### Financial Data Sources
- [Yahoo Finance API](https://rapidapi.com/apidojo/api/yahoo-finance1/)
- [Alpha Vantage API](https://www.alphavantage.co/documentation/)
- [NewsAPI](https://newsapi.org/docs)

### Design Inspiration
- **Duolingo**: Gamification and educational progression
- **Phantom Wallet**: Premium fintech UI/UX
- **SnapChat**: Intuitive camera and sharing flow
- **Robinhood**: Beginner-friendly financial interfaces

## 🎨 Brand Identity Guidelines

### Ghost Mascot Usage
- **Personality**: Helpful, knowledgeable, friendly but not pushy
- **Appearance**: Friendly ghost with halo, conveying trustworthiness
- **Interactions**: Appears during key learning moments and achievements
- **Voice**: Encouraging, educational, never promotes risky behavior

### Color Palette
- **Primary**: Deep purple (#8B5CF6) - premium, trustworthy
- **Success/Bullish**: Green (#10B981) - positive market sentiment
- **Warning/Bearish**: Red (#EF4444) - negative market sentiment
- **Neutral**: Gray shades for educational content and backgrounds
- **Accent**: Gold (#F59E0B) - achievements and special highlights

### Typography & Voice
- **Headers**: Bold, clear, confidence-inspiring
- **Body Text**: Readable, educational, jargon-free
- **Tone**: Friendly expert, encouraging teacher, never pushy salesperson
- **Educational Content**: Step-by-step, building complexity gradually

## 💡 Future Expansion Opportunities

### Advanced Features (Post-MVP)
- **Multi-Timeframe Analysis**: Compare patterns across different time periods
- **Portfolio Integration**: Connect with trading accounts for personalized insights
- **Advanced Indicators**: Support for more technical analysis tools
- **Social Learning**: User-generated educational content and discussions

### Monetization Options
- **Premium Subscriptions**: Advanced analysis features and unlimited usage
- **Educational Courses**: Structured learning paths for trading concepts
- **API Access**: Allow developers to integrate Bull Snap analysis
- **Partner Integrations**: Affiliate relationships with educational platforms

### Platform Expansion
- **Web Application**: Desktop version for detailed analysis
- **Browser Extension**: Analyze charts directly on trading websites
- **Apple Watch**: Quick analysis notifications and streak tracking
- **Smart TV**: Educational content and market overview displays

---

**Remember**: Bull Snap's success depends on making chart analysis feel approachable and educational rather than intimidating or speculative. Every feature should reinforce learning and build user confidence in understanding market patterns, while maintaining clear boundaries around educational vs. financial advice.

The ghost mascot, premium design, and gamified learning system work together to create an experience that's both trustworthy and engaging - helping beginners develop genuine trading knowledge rather than just seeking quick predictions.
