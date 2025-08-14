export const Colors = {
  // Primary Brand Colors
  primary: '#8B5CF6', // Deep purple - premium, trustworthy
  primaryLight: '#A78BFA',
  primaryDark: '#7C3AED',
  
  // Market Sentiment Colors
  bullish: '#10B981', // Green - positive market sentiment
  bullishLight: '#34D399',
  bearish: '#EF4444', // Red - negative market sentiment
  bearishLight: '#F87171',
  neutral: '#6B7280', // Gray - neutral sentiment
  
  // Achievement & Special Colors
  gold: '#F59E0B', // Gold - achievements and special highlights
  goldLight: '#FBBF24',
  
  // Background & Surface Colors
  background: '#FFFFFF',
  surface: '#F9FAFB',
  surfaceSecondary: '#F3F4F6',
  
  // Text Colors
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  
  // Border & Divider Colors
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  
  // Status Colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Chart Pattern Colors
  support: '#10B981', // Green for support levels
  resistance: '#EF4444', // Red for resistance levels
  trendline: '#8B5CF6', // Purple for trend lines
  breakout: '#F59E0B', // Gold for breakout zones
  
  // Ghost Mascot Colors
  ghost: '#E5E7EB',
  ghostHalo: '#FCD34D',
  
  // Transparent Overlays
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.1)',
  
  // Gradients
  primaryGradient: ['#8B5CF6', '#A78BFA'],
  successGradient: ['#10B981', '#34D399'],
  warningGradient: ['#F59E0B', '#FBBF24'],
  errorGradient: ['#EF4444', '#F87171'],
} as const;