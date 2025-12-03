/**
 * Emotion Analysis Engine
 * Analyzes voice transcripts for emotional patterns, confidence, and energy levels
 */

export interface EmotionAnalysis {
  // Core emotions (0-100 scale)
  happiness: number;
  sadness: number;
  anxiety: number;
  anger: number;
  excitement: number;
  calmness: number;
  
  // Psychological metrics
  confidence: number;      // 0-100
  energy: number;          // 0-100
  optimism: number;        // 0-100
  stress: number;          // 0-100
  
  // Overall sentiment
  sentiment: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
  sentimentScore: number;  // -100 to +100
  
  // Linguistic patterns
  wordCount: number;
  positiveWords: string[];
  negativeWords: string[];
  powerWords: string[];    // Words indicating confidence/strength
  uncertainWords: string[]; // Words indicating doubt/uncertainty
  
  // Summary
  dominantEmotion: string;
  emotionalState: string;
  insights: string[];
}

export class EmotionAnalyzer {
  // Emotion keyword dictionaries
  private emotionKeywords = {
    happiness: ['happy', 'joy', 'excited', 'great', 'amazing', 'wonderful', 'fantastic', 'love', 'blessed', 'grateful', 'thankful', 'delighted', 'pleased', 'cheerful', 'content'],
    sadness: ['sad', 'down', 'depressed', 'unhappy', 'miserable', 'disappointed', 'hurt', 'lonely', 'empty', 'hopeless', 'crying', 'tears', 'grief', 'sorrow'],
    anxiety: ['anxious', 'worried', 'nervous', 'stressed', 'overwhelmed', 'panic', 'fear', 'scared', 'tense', 'uneasy', 'restless', 'concerned', 'troubled'],
    anger: ['angry', 'mad', 'furious', 'frustrated', 'annoyed', 'irritated', 'rage', 'hate', 'pissed', 'upset', 'bitter', 'resentful'],
    excitement: ['excited', 'thrilled', 'pumped', 'energized', 'enthusiastic', 'eager', 'motivated', 'inspired', 'passionate', 'fired up'],
    calmness: ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil', 'composed', 'balanced', 'centered', 'zen', 'mellow'],
  };

  private confidenceIndicators = {
    high: ['confident', 'sure', 'certain', 'definitely', 'absolutely', 'clearly', 'obviously', 'know', 'believe', 'strong', 'capable', 'ready', 'determined', 'will', 'can do'],
    low: ['maybe', 'perhaps', 'might', 'unsure', 'doubt', 'uncertain', 'confused', 'lost', 'don\'t know', 'not sure', 'worried', 'scared', 'afraid', 'hesitant'],
  };

  private energyIndicators = {
    high: ['energized', 'active', 'productive', 'busy', 'working', 'doing', 'moving', 'running', 'fast', 'quick', 'motivated', 'driven', 'go go go'],
    low: ['tired', 'exhausted', 'drained', 'fatigued', 'sleepy', 'lazy', 'slow', 'sluggish', 'unmotivated', 'lethargic', 'worn out'],
  };

  private positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome', 'brilliant', 'perfect', 'beautiful', 'lovely', 'nice', 'pleasant', 'positive', 'success', 'win', 'achieve', 'accomplish', 'progress', 'improve', 'better', 'best'];
  
  private negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'worst', 'fail', 'failure', 'problem', 'issue', 'difficult', 'hard', 'struggle', 'pain', 'hurt', 'wrong', 'mistake', 'regret', 'sorry'];

  analyze(transcript: string): EmotionAnalysis {
    const text = transcript.toLowerCase();
    const words = text.split(/\s+/);
    const wordCount = words.length;

    // Calculate emotion scores
    const emotions = {
      happiness: this.calculateEmotionScore(text, this.emotionKeywords.happiness),
      sadness: this.calculateEmotionScore(text, this.emotionKeywords.sadness),
      anxiety: this.calculateEmotionScore(text, this.emotionKeywords.anxiety),
      anger: this.calculateEmotionScore(text, this.emotionKeywords.anger),
      excitement: this.calculateEmotionScore(text, this.emotionKeywords.excitement),
      calmness: this.calculateEmotionScore(text, this.emotionKeywords.calmness),
    };

    // Calculate psychological metrics
    const confidence = this.calculateConfidence(text);
    const energy = this.calculateEnergy(text);
    const optimism = this.calculateOptimism(text);
    const stress = this.calculateStress(text);

    // Calculate sentiment
    const sentimentScore = this.calculateSentiment(text);
    const sentiment = this.categorizeSentiment(sentimentScore);

    // Find dominant emotion
    const dominantEmotion = Object.entries(emotions).reduce((a, b) => 
      emotions[a[0] as keyof typeof emotions] > emotions[b[0] as keyof typeof emotions] ? a : b
    )[0];

    // Extract word lists
    const positiveWords = this.extractWords(text, this.positiveWords);
    const negativeWords = this.extractWords(text, this.negativeWords);
    const powerWords = this.extractWords(text, this.confidenceIndicators.high);
    const uncertainWords = this.extractWords(text, this.confidenceIndicators.low);

    // Generate insights
    const insights = this.generateInsights({
      ...emotions,
      confidence,
      energy,
      optimism,
      stress,
      dominantEmotion,
      sentimentScore,
    });

    // Determine emotional state
    const emotionalState = this.determineEmotionalState(emotions, confidence, energy);

    return {
      ...emotions,
      confidence,
      energy,
      optimism,
      stress,
      sentiment,
      sentimentScore,
      wordCount,
      positiveWords,
      negativeWords,
      powerWords,
      uncertainWords,
      dominantEmotion,
      emotionalState,
      insights,
    };
  }

  private calculateEmotionScore(text: string, keywords: string[]): number {
    let score = 0;
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        score += matches.length * 10;
      }
    });
    return Math.min(100, score);
  }

  private calculateConfidence(text: string): number {
    const highScore = this.calculateEmotionScore(text, this.confidenceIndicators.high);
    const lowScore = this.calculateEmotionScore(text, this.confidenceIndicators.low);
    
    // Base confidence at 50, adjust based on indicators
    let confidence = 50 + (highScore - lowScore) / 2;
    
    // Exclamation marks indicate confidence
    const exclamations = (text.match(/!/g) || []).length;
    confidence += exclamations * 2;
    
    // Questions indicate uncertainty
    const questions = (text.match(/\?/g) || []).length;
    confidence -= questions * 3;
    
    return Math.max(0, Math.min(100, confidence));
  }

  private calculateEnergy(text: string): number {
    const highScore = this.calculateEmotionScore(text, this.energyIndicators.high);
    const lowScore = this.calculateEmotionScore(text, this.energyIndicators.low);
    
    let energy = 50 + (highScore - lowScore) / 2;
    
    // Exclamation marks and caps indicate high energy
    const exclamations = (text.match(/!/g) || []).length;
    const capsWords = (text.match(/\b[A-Z]{2,}\b/g) || []).length;
    energy += exclamations * 3 + capsWords * 5;
    
    return Math.max(0, Math.min(100, energy));
  }

  private calculateOptimism(text: string): number {
    const futurePositive = ['will', 'going to', 'excited for', 'looking forward', 'can\'t wait', 'hope', 'dream', 'goal', 'plan'];
    const futureNegative = ['won\'t', 'never', 'can\'t', 'impossible', 'hopeless', 'give up'];
    
    const positiveScore = this.calculateEmotionScore(text, futurePositive);
    const negativeScore = this.calculateEmotionScore(text, futureNegative);
    
    return Math.max(0, Math.min(100, 50 + (positiveScore - negativeScore) / 2));
  }

  private calculateStress(text: string): number {
    const stressIndicators = [
      ...this.emotionKeywords.anxiety,
      ...this.emotionKeywords.anger,
      'overwhelmed', 'pressure', 'deadline', 'rush', 'hurry', 'too much', 'can\'t handle'
    ];
    
    return this.calculateEmotionScore(text, stressIndicators);
  }

  private calculateSentiment(text: string): number {
    const positiveScore = this.calculateEmotionScore(text, this.positiveWords);
    const negativeScore = this.calculateEmotionScore(text, this.negativeWords);
    
    // Combine with emotion scores
    const emotionPositive = this.calculateEmotionScore(text, [
      ...this.emotionKeywords.happiness,
      ...this.emotionKeywords.excitement,
      ...this.emotionKeywords.calmness,
    ]);
    const emotionNegative = this.calculateEmotionScore(text, [
      ...this.emotionKeywords.sadness,
      ...this.emotionKeywords.anxiety,
      ...this.emotionKeywords.anger,
    ]);
    
    const totalPositive = positiveScore + emotionPositive;
    const totalNegative = negativeScore + emotionNegative;
    
    // Scale to -100 to +100
    return Math.max(-100, Math.min(100, (totalPositive - totalNegative) / 2));
  }

  private categorizeSentiment(score: number): EmotionAnalysis['sentiment'] {
    if (score > 50) return 'very_positive';
    if (score > 10) return 'positive';
    if (score > -10) return 'neutral';
    if (score > -50) return 'negative';
    return 'very_negative';
  }

  private extractWords(text: string, keywords: string[]): string[] {
    const found: string[] = [];
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        found.push(keyword);
      }
    });
    return found;
  }

  private generateInsights(metrics: any): string[] {
    const insights: string[] = [];

    // Confidence insights
    if (metrics.confidence > 75) {
      insights.push("You're radiating confidence today! 💪");
    } else if (metrics.confidence < 30) {
      insights.push("Feeling uncertain? That's okay - growth happens outside comfort zones.");
    }

    // Energy insights
    if (metrics.energy > 75) {
      insights.push("Your energy levels are through the roof! ⚡");
    } else if (metrics.energy < 30) {
      insights.push("Energy seems low - remember to rest and recharge. 🔋");
    }

    // Emotional insights
    if (metrics.happiness > 60) {
      insights.push("Happiness is shining through your words! ☀️");
    }
    if (metrics.stress > 60) {
      insights.push("Stress levels detected - consider some self-care. 🧘");
    }
    if (metrics.excitement > 60) {
      insights.push("Your excitement is contagious! 🎉");
    }

    // Sentiment insights
    if (metrics.sentimentScore > 50) {
      insights.push("Overall vibe: Very positive! Keep this momentum going! 🚀");
    } else if (metrics.sentimentScore < -30) {
      insights.push("Tough day? Tomorrow is a fresh start. 🌅");
    }

    // Optimism insights
    if (metrics.optimism > 70) {
      insights.push("Your optimism about the future is inspiring! 🌟");
    }

    return insights;
  }

  private determineEmotionalState(
    emotions: any,
    confidence: number,
    energy: number
  ): string {
    // High energy + high confidence + positive emotions
    if (energy > 70 && confidence > 70 && emotions.happiness > 50) {
      return "Thriving & Empowered";
    }
    
    // High energy + excitement
    if (energy > 70 && emotions.excitement > 60) {
      return "Energized & Motivated";
    }
    
    // Calm + confident
    if (emotions.calmness > 60 && confidence > 60) {
      return "Centered & Confident";
    }
    
    // Low energy + sadness
    if (energy < 30 && emotions.sadness > 50) {
      return "Drained & Melancholic";
    }
    
    // High stress + anxiety
    if (emotions.anxiety > 60 || emotions.stress > 60) {
      return "Stressed & Overwhelmed";
    }
    
    // Anger dominant
    if (emotions.anger > 60) {
      return "Frustrated & Tense";
    }
    
    // Balanced state
    if (confidence > 40 && confidence < 70 && energy > 40 && energy < 70) {
      return "Balanced & Steady";
    }
    
    return "Processing & Reflecting";
  }
}

// Mock speech-to-text (in production, use Web Speech API or external service)
export function transcribeAudio(audioBlob: Blob): Promise<string> {
  return new Promise((resolve) => {
    // In production, this would call a real speech-to-text API
    // For now, we'll simulate it
    setTimeout(() => {
      resolve("This is a simulated transcription. In production, this would be real speech-to-text.");
    }, 1000);
  });
}
