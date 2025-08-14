import { createClient } from '@supabase/supabase-js';
import { Config } from '../constants/Config';
import { User, ChartSnap, SnapAnalysis, UserAchievement, DailyStats, AssetPopularity } from '../types';

// Initialize Supabase client
export const supabase = createClient(
  Config.supabase.url,
  Config.supabase.anonKey
);

// Authentication Service
export const AuthService = {
  // Sign up with email and password
  async signUp(email: string, password: string, username?: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username,
            experience_level: 'beginner',
            total_points: 0,
            current_streak: 0,
            longest_streak: 0,
            total_snaps: 0,
          },
        },
      });

      if (error) throw error;

      // Create profile after successful signup
      if (data.user) {
        await this.createProfile(data.user.id, email, username);
      }

      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Sign in with email and password
  async signIn(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Sign out
  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  // Get current session
  async getSession() {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Create user profile
  async createProfile(userId: string, email: string, username?: string) {
    try {
      const { error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          username: username || email.split('@')[0],
          experience_level: 'beginner',
          total_points: 0,
          current_streak: 0,
          longest_streak: 0,
          total_snaps: 0,
        });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  // Get user profile
  async getProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Update user profile
  async updateProfile(userId: string, updates: Partial<User>) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

// Chart Snaps Service
export const ChartSnapsService = {
  // Create new chart snap
  async createSnap(snapData: Omit<ChartSnap, 'id' | 'created_at'>) {
    try {
      const { data, error } = await supabase
        .from('chart_snaps')
        .insert(snapData)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get user's chart snaps
  async getUserSnaps(userId: string, limit = 20, offset = 0) {
    try {
      const { data, error } = await supabase
        .from('chart_snaps')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get single chart snap
  async getSnap(snapId: string) {
    try {
      const { data, error } = await supabase
        .from('chart_snaps')
        .select('*')
        .eq('id', snapId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

// Analysis Service
export const AnalysisService = {
  // Create new analysis
  async createAnalysis(analysisData: Omit<SnapAnalysis, 'id' | 'created_at'>) {
    try {
      const { data, error } = await supabase
        .from('snap_analyses')
        .insert(analysisData)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get analysis for a snap
  async getAnalysis(snapId: string) {
    try {
      const { data, error } = await supabase
        .from('snap_analyses')
        .select('*')
        .eq('snap_id', snapId)
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Update user feedback on analysis
  async updateFeedback(analysisId: string, feedback: -1 | 0 | 1) {
    try {
      const { data, error } = await supabase
        .from('snap_analyses')
        .update({ user_feedback: feedback })
        .eq('id', analysisId)
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

// User Stats Service
export const UserStatsService = {
  // Update daily stats
  async updateDailyStats(userId: string, date: string, updates: Partial<DailyStats>) {
    try {
      const { data, error } = await supabase
        .from('daily_stats')
        .upsert({
          user_id: userId,
          stat_date: date,
          ...updates,
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get user stats for a date range
  async getUserStats(userId: string, startDate: string, endDate: string) {
    try {
      const { data, error } = await supabase
        .from('daily_stats')
        .select('*')
        .eq('user_id', userId)
        .gte('stat_date', startDate)
        .lte('stat_date', endDate)
        .order('stat_date', { ascending: true });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Create or update achievement
  async createAchievement(achievementData: Omit<UserAchievement, 'id' | 'earned_at'>) {
    try {
      const { data, error } = await supabase
        .from('user_achievements')
        .upsert(achievementData, { onConflict: 'user_id,achievement_type' })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

// Asset Popularity Service
export const AssetPopularityService = {
  // Update asset popularity
  async updateAssetPopularity(assetSymbol: string, assetName?: string, sentiment?: number) {
    try {
      const { data, error } = await supabase
        .from('asset_popularity')
        .upsert({
          asset_symbol: assetSymbol,
          asset_name: assetName,
          snap_count: 1,
          average_sentiment: sentiment || 0,
        }, { onConflict: 'asset_symbol' })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get trending assets
  async getTrendingAssets(limit = 10) {
    try {
      const { data, error } = await supabase
        .from('asset_popularity')
        .select('*')
        .order('snap_count', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },
};

// Storage Service
export const StorageService = {
  // Upload image to Supabase storage
  async uploadImage(file: File, path: string) {
    try {
      const { data, error } = await supabase.storage
        .from('chart-images')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get public URL for image
  getImageUrl(path: string) {
    const { data } = supabase.storage
      .from('chart-images')
      .getPublicUrl(path);

    return data.publicUrl;
  },

  // Delete image from storage
  async deleteImage(path: string) {
    try {
      const { error } = await supabase.storage
        .from('chart-images')
        .remove([path]);

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  },
};