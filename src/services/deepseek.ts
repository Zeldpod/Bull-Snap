import { Config } from '../constants/Config';
import { AnalysisData, DeepSeekResponse } from '../types';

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

export const DeepSeekService = {
  // Analyze chart image using DeepSeek AI
  async analyzeChart(imageUri: string, userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner') {
    try {
      // Convert image to base64 for API
      const base64Image = await this.imageToBase64(imageUri);
      
      const response = await fetch(Config.deepseek.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: Config.deepseek.model,
          messages: [
            {
              role: 'system',
              content: CHART_ANALYSIS_PROMPT,
            },
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `Please analyze this trading chart. User level: ${userLevel}. Provide educational insights suitable for this experience level.`,
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
          max_tokens: Config.deepseek.maxTokens,
          temperature: Config.deepseek.temperature,
        }),
      });

      if (!response.ok) {
        throw new Error(`DeepSeek API error: ${response.status}`);
      }

      const data: DeepSeekResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No analysis response from AI');
      }

      const analysisContent = data.choices[0].message.content;
      const parsedAnalysis = this.parseAnalysisResponse(analysisContent);
      
      return { data: parsedAnalysis, error: null };
    } catch (error) {
      console.error('DeepSeek analysis error:', error);
      return { data: null, error };
    }
  },

  // Convert image URI to base64
  async imageToBase64(imageUri: string): Promise<string> {
    try {
      // For React Native, we need to handle different URI types
      if (imageUri.startsWith('data:')) {
        // Already base64
        return imageUri.split(',')[1];
      } else if (imageUri.startsWith('file://') || imageUri.startsWith('content://')) {
        // Local file - read and convert
        const response = await fetch(imageUri);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } else {
        // Remote URL - fetch and convert
        const response = await fetch(imageUri);
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }
    } catch (error) {
      console.error('Image to base64 conversion error:', error);
      throw new Error('Failed to process image for analysis');
    }
  },

  // Parse AI response into structured data
  parseAnalysisResponse(content: string): AnalysisData {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const jsonContent = jsonMatch[0];
        const parsed = JSON.parse(jsonContent);
        
        // Validate and structure the parsed data
        return this.validateAnalysisData(parsed);
      }

      // Fallback: parse unstructured text
      return this.parseUnstructuredResponse(content);
    } catch (error) {
      console.error('Analysis response parsing error:', error);
      // Return default structure with parsed text
      return this.parseUnstructuredResponse(content);
    }
  },

  // Validate and structure parsed analysis data
  validateAnalysisData(parsed: any): AnalysisData {
    return {
      asset_identification: {
        ticker_symbol: parsed.asset_identification?.ticker_symbol || undefined,
        chart_type: parsed.asset_identification?.chart_type || 'unknown',
        quality_assessment: parsed.asset_identification?.quality_assessment || 'unknown',
      },
      pattern_analysis: {
        patterns: parsed.pattern_analysis?.patterns || [],
        trends: parsed.pattern_analysis?.trends || [],
        support_resistance: parsed.pattern_analysis?.support_resistance || [],
      },
      technical_indicators: {
        moving_averages: parsed.technical_indicators?.moving_averages || [],
        rsi_levels: parsed.technical_indicators?.rsi_levels || [],
        volume_patterns: parsed.technical_indicators?.volume_patterns || [],
      },
      educational_explanation: {
        summary: parsed.educational_explanation?.summary || 'Analysis completed',
        beginner_terms: parsed.educational_explanation?.beginner_terms || 'Pattern analysis provided',
        risk_factors: parsed.educational_explanation?.risk_factors || 'Always do your own research',
      },
      sentiment_confidence: {
        overall_sentiment: parsed.sentiment_confidence?.overall_sentiment || 'neutral',
        confidence_score: parsed.sentiment_confidence?.confidence_score || 50,
        key_levels: parsed.sentiment_confidence?.key_levels || [],
      },
    };
  },

  // Parse unstructured text response
  parseUnstructuredResponse(content: string): AnalysisData {
    // Extract sentiment from text
    const sentiment = this.extractSentimentFromText(content);
    
    // Extract confidence score
    const confidenceScore = this.extractConfidenceFromText(content);
    
    // Extract patterns
    const patterns = this.extractPatternsFromText(content);
    
    return {
      asset_identification: {
        ticker_symbol: undefined,
        chart_type: 'unknown',
        quality_assessment: 'analysis_completed',
      },
      pattern_analysis: {
        patterns: patterns,
        trends: [],
        support_resistance: [],
      },
      technical_indicators: {
        moving_averages: [],
        rsi_levels: [],
        volume_patterns: [],
      },
      educational_explanation: {
        summary: content.substring(0, 200) + '...',
        beginner_terms: 'Chart analysis completed',
        risk_factors: 'Always do your own research and never risk more than you can afford to lose',
      },
      sentiment_confidence: {
        overall_sentiment: sentiment,
        confidence_score: confidenceScore,
        key_levels: [],
      },
    };
  },

  // Extract sentiment from text
  extractSentimentFromText(text: string): 'bullish' | 'bearish' | 'neutral' {
    const lowerText = text.toLowerCase();
    
    const bullishWords = ['bullish', 'bull', 'up', 'rise', 'gain', 'positive', 'strong', 'breakout', 'support'];
    const bearishWords = ['bearish', 'bear', 'down', 'fall', 'drop', 'negative', 'weak', 'breakdown', 'resistance'];
    
    const bullishCount = bullishWords.filter(word => lowerText.includes(word)).length;
    const bearishCount = bearishWords.filter(word => lowerText.includes(word)).length;
    
    if (bullishCount > bearishCount) return 'bullish';
    if (bearishCount > bullishCount) return 'bearish';
    return 'neutral';
  },

  // Extract confidence score from text
  extractConfidenceFromText(text: string): number {
    const confidenceMatch = text.match(/(\d+)%?\s*confidence/);
    if (confidenceMatch) {
      return parseInt(confidenceMatch[1]);
    }
    
    // Estimate confidence based on text length and detail
    const words = text.split(' ').length;
    if (words > 100) return 80;
    if (words > 50) return 60;
    return 40;
  },

  // Extract patterns from text
  extractPatternsFromText(text: string): string[] {
    const patterns: string[] = [];
    const lowerText = text.toLowerCase();
    
    const patternKeywords = [
      'hammer', 'doji', 'engulfing', 'morning star', 'evening star',
      'triangle', 'flag', 'pennant', 'support', 'resistance',
      'trendline', 'channel', 'breakout', 'breakdown'
    ];
    
    patternKeywords.forEach(pattern => {
      if (lowerText.includes(pattern)) {
        patterns.push(pattern);
      }
    });
    
    return patterns;
  },

  // Retry analysis with exponential backoff
  async analyzeChartWithRetry(imageUri: string, userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner', maxRetries = Config.analysis.maxRetries) {
    let lastError: any;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await this.analyzeChart(imageUri, userLevel);
        if (result.data) {
          return result;
        }
        lastError = result.error;
      } catch (error) {
        lastError = error;
      }
      
      // Wait before retry with exponential backoff
      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s...
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    return { data: null, error: lastError };
  },
};