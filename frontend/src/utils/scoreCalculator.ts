// Local engagement score calculator for demo
export const calculateEngagementScore = (profile: any): number => {
  const posts = profile.posts || [];
  const followers = profile.followers || 1;
  
  if (!posts.length || followers === 0) return 0;
  
  const recentPosts = posts.slice(-5);
  
  const totalLikes = recentPosts.reduce((sum: number, p: any) => sum + (p.likes || 0), 0);
  const totalComments = recentPosts.reduce((sum: number, p: any) => sum + (p.comments || 0), 0);
  
  const avgLikesRatio = (totalLikes / recentPosts.length) / followers;
  const avgCommentsRatio = (totalComments / recentPosts.length) / followers;
  const commentToLikeRatio = totalComments / Math.max(totalLikes, 1);
  
  let growthRate = 0;
  if (recentPosts.length >= 2) {
    const recentEngagement = recentPosts[0].likes + recentPosts[0].comments;
    const oldEngagement = recentPosts[recentPosts.length - 1].likes + recentPosts[recentPosts.length - 1].comments;
    growthRate = oldEngagement > 0 ? (recentEngagement - oldEngagement) / oldEngagement : 0;
  }
  
  const viralPosts = recentPosts.filter((p: any) => 
    ((p.likes + p.comments) / followers) > 0.05
  ).length;
  const viralityBoost = 1 + (viralPosts * 0.1);
  
  const baseScore = (
    0.35 * avgLikesRatio +
    0.35 * avgCommentsRatio +
    0.15 * commentToLikeRatio +
    0.15 * Math.max(growthRate, 0)
  );
  
  const followerFactor = Math.log10(followers + 1);
  const finalScore = baseScore * followerFactor * viralityBoost * 100;
  
  return Math.min(Math.round(finalScore * 10) / 10, 100);
};

export const calculateAvgEngagement = (profile: any): number => {
  const posts = profile.posts || [];
  const followers = profile.followers || 1;
  
  if (!posts.length) return 0;
  
  const totalEngagement = posts.reduce((sum: number, p: any) => 
    sum + (p.likes || 0) + (p.comments || 0), 0
  );
  const avgEngagement = totalEngagement / posts.length;
  const engagementRate = avgEngagement / followers;
  
  return Math.round(engagementRate * 10000) / 10000;
};

export const getCategory = (score: number, avgEngagement: number): 'hot' | 'warm' | 'cold' => {
  if (score >= 70 && avgEngagement > 0.05) return 'hot';
  if (score < 40) return 'cold';
  return 'warm';
};

export const generateRecommendations = (profile: any, score: number): any[] => {
  const recommendations = [];
  
  if (score >= 70) {
    recommendations.push({
      product: 'Premium Growth Package',
      product_id: 'premium_growth',
      description: 'Accelerate your already strong engagement',
      price: 999,
      confidence: 0.9,
      reason: 'High engagement score indicates readiness for premium services',
      template: 'premium',
      category: 'growth',
      metrics: { engagement_rate: profile.avgEngagement, score, trend: 'growing' }
    });
  } else if (score >= 40) {
    recommendations.push({
      product: 'Engagement Booster',
      product_id: 'engagement_boost',
      description: 'Increase your audience interaction',
      price: 499,
      confidence: 0.75,
      reason: 'Moderate engagement with growth potential',
      template: 'standard',
      category: 'engagement',
      metrics: { engagement_rate: profile.avgEngagement, score, trend: 'stable' }
    });
  } else {
    recommendations.push({
      product: 'Foundation Package',
      product_id: 'foundation',
      description: 'Build your audience from the ground up',
      price: 299,
      confidence: 0.85,
      reason: 'Early stage growth opportunity',
      template: 'starter',
      category: 'foundation',
      metrics: { engagement_rate: profile.avgEngagement, score, trend: 'stable' }
    });
  }
  
  return recommendations;
};

export const analyzeTrend = (posts: any[]): any => {
  if (!posts || posts.length < 2) {
    return { trend: 'stable', direction: 0, consistency: 0 };
  }
  
  const sortedPosts = [...posts].sort((a, b) => a.date.localeCompare(b.date));
  const engagements = sortedPosts.map(p => p.likes + p.comments);
  
  if (engagements.length >= 2) {
    const n = engagements.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const xMean = x.reduce((a, b) => a + b) / n;
    const yMean = engagements.reduce((a: number, b: number) => a + b) / n;
    
    const numerator = x.reduce((sum, xi, i) => sum + (xi - xMean) * (engagements[i] - yMean), 0);
    const denominator = x.reduce((sum, xi) => sum + Math.pow(xi - xMean, 2), 0);
    const slope = denominator !== 0 ? numerator / denominator : 0;
    
    const trend = slope > 100 ? 'growing' : slope < -100 ? 'declining' : 'stable';
    
    const variance = engagements.reduce((sum: number, e: number) => 
      sum + Math.pow(e - yMean, 2), 0
    ) / n;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.max(0, Math.min(1 - (stdDev / Math.max(yMean, 1)), 1));
    
    return { trend, direction: slope, consistency: Math.round(consistency * 100) / 100 };
  }
  
  return { trend: 'stable', direction: 0, consistency: 0.5 };
};
