-- Bull Snap Database Schema for Supabase
-- Run these commands in your Supabase SQL editor

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_snaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE snap_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_popularity ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for chart_snaps
CREATE POLICY "Users can view own snaps" ON chart_snaps FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own snaps" ON chart_snaps FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own snaps" ON chart_snaps FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own snaps" ON chart_snaps FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for snap_analyses
CREATE POLICY "Users can view own analyses" ON snap_analyses FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM chart_snaps 
    WHERE chart_snaps.id = snap_analyses.snap_id 
    AND chart_snaps.user_id = auth.uid()
  )
);
CREATE POLICY "Users can insert own analyses" ON snap_analyses FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM chart_snaps 
    WHERE chart_snaps.id = snap_analyses.snap_id 
    AND chart_snaps.user_id = auth.uid()
  )
);
CREATE POLICY "Users can update own analyses" ON snap_analyses FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM chart_snaps 
    WHERE chart_snaps.id = snap_analyses.snap_id 
    AND chart_snaps.user_id = auth.uid()
  )
);

-- RLS Policies for user_achievements
CREATE POLICY "Users can view own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for daily_stats
CREATE POLICY "Users can view own stats" ON daily_stats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own stats" ON daily_stats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own stats" ON daily_stats FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for asset_popularity (public read, authenticated insert/update)
CREATE POLICY "Anyone can view asset popularity" ON asset_popularity FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert asset popularity" ON asset_popularity FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update asset popularity" ON asset_popularity FOR UPDATE USING (auth.role() = 'authenticated');

-- Create storage bucket for chart images
INSERT INTO storage.buckets (id, name, public) VALUES ('chart-images', 'chart-images', true);

-- Storage policies for chart images
CREATE POLICY "Users can upload own images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'chart-images' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view own images" ON storage.objects FOR SELECT USING (
  bucket_id = 'chart-images' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update own images" ON storage.objects FOR UPDATE USING (
  bucket_id = 'chart-images' AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own images" ON storage.objects FOR DELETE USING (
  bucket_id = 'chart-images' AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create indexes for better performance
CREATE INDEX idx_chart_snaps_user_id ON chart_snaps(user_id);
CREATE INDEX idx_chart_snaps_created_at ON chart_snaps(created_at);
CREATE INDEX idx_snap_analyses_snap_id ON snap_analyses(snap_id);
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_daily_stats_user_id ON daily_stats(user_id);
CREATE INDEX idx_daily_stats_date ON daily_stats(stat_date);
CREATE INDEX idx_asset_popularity_symbol ON asset_popularity(asset_symbol);
CREATE INDEX idx_asset_popularity_count ON asset_popularity(snap_count);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for profiles table
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();