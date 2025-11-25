from config import Config
from ai_engine import EngagementAnalyzer
import logging

logger = logging.getLogger(__name__)

class RecommendationEngine:
    """AI-powered product recommendation system"""
    
    def __init__(self):
        self.analyzer = EngagementAnalyzer()
        self.products = Config.PRODUCTS
    
    def get_recommendations(self, profile_data, score, avg_engagement):
        """
        Generate personalized product recommendations based on engagement analysis
        
        Returns list of recommended products with confidence scores and reasoning
        """
        category = self.analyzer.get_engagement_category(score, avg_engagement)
        posts = profile_data.get('posts', [])
        trend = self.analyzer.analyze_engagement_trend(posts)
        
        recommendations = []
        
        # Primary recommendation based on category
        if category == 'hot':
            recommendations.append(self._recommend_reach_booster(profile_data, score, avg_engagement, trend))
        elif category == 'cold':
            recommendations.append(self._recommend_engagement_kickstart(profile_data, score, avg_engagement, trend))
        else:
            recommendations.append(self._recommend_growth_analytics(profile_data, score, avg_engagement, trend))
        
        # Secondary recommendation - Content Optimizer (always relevant)
        if score < 90:  # Only recommend if there's room for improvement
            recommendations.append(self._recommend_content_optimizer(profile_data, score, avg_engagement, trend))
        
        # Sort by confidence
        recommendations.sort(key=lambda x: x['confidence'], reverse=True)
        
        return recommendations[:3]  # Return top 3 recommendations
    
    def _recommend_reach_booster(self, profile_data, score, avg_engagement, trend):
        """Recommend Reach Booster for high-performing profiles"""
        product = self.products['reach_booster']
        
        # Calculate confidence based on multiple factors
        confidence = 0.85  # Base confidence
        
        if avg_engagement > 0.08:
            confidence += 0.1
        if trend['trend'] == 'growing':
            confidence += 0.05
        if trend['consistency'] > 0.7:
            confidence += 0.05
        
        confidence = min(confidence, 0.99)
        
        # Generate personalized message
        engagement_multiple = round(avg_engagement / 0.02, 1)
        template = (
            f"Your posts are performing exceptionally with {engagement_multiple}x average engagement! "
            f"Our Reach Booster Ads can help you scale this success to reach 10x more potential customers. "
            f"Limited time offer: Get 20% off your first campaign!"
        )
        
        reason = f"High engagement ({round(avg_engagement * 100, 2)}%) indicates strong audience connection"
        if trend['trend'] == 'growing':
            reason += " with growing momentum"
        
        return {
            'product': product['name'],
            'product_id': 'reach_booster',
            'description': product['description'],
            'price': product['price'],
            'confidence': round(confidence * 100, 1),
            'reason': reason,
            'template': template,
            'category': 'hot',
            'metrics': {
                'engagement_rate': round(avg_engagement * 100, 2),
                'score': score,
                'trend': trend['trend']
            }
        }
    
    def _recommend_engagement_kickstart(self, profile_data, score, avg_engagement, trend):
        """Recommend Engagement Kickstart for low-performing profiles"""
        product = self.products['engagement_kickstart']
        
        confidence = 0.82  # Base confidence
        
        if avg_engagement < 0.01:
            confidence += 0.08
        if trend['trend'] == 'declining':
            confidence += 0.05
        
        confidence = min(confidence, 0.99)
        
        followers = profile_data.get('followers', 0)
        posts = profile_data.get('posts', [])
        avg_post_engagement = sum(p.get('likes', 0) + p.get('comments', 0) for p in posts) / max(len(posts), 1)
        
        template = (
            f"We noticed your audience ({followers:,} followers) is relatively quiet with "
            f"{round(avg_post_engagement)} average interactions per post. "
            f"Our Engagement Kickstart Kit includes 30+ proven content templates and "
            f"engagement strategies that have helped similar profiles increase comments by 300%. "
            f"Start your 14-day free trial today!"
        )
        
        reason = f"Low engagement rate ({round(avg_engagement * 100, 2)}%) suggests untapped potential"
        if trend['trend'] == 'declining':
            reason += " with declining trend requiring immediate action"
        
        return {
            'product': product['name'],
            'product_id': 'engagement_kickstart',
            'description': product['description'],
            'price': product['price'],
            'confidence': round(confidence * 100, 1),
            'reason': reason,
            'template': template,
            'category': 'cold',
            'metrics': {
                'engagement_rate': round(avg_engagement * 100, 2),
                'score': score,
                'trend': trend['trend']
            }
        }
    
    def _recommend_growth_analytics(self, profile_data, score, avg_engagement, trend):
        """Recommend Growth Analytics for medium-performing profiles"""
        product = self.products['growth_analytics']
        
        confidence = 0.80  # Base confidence
        
        if 50 <= score <= 75:
            confidence += 0.08
        if trend['consistency'] < 0.5:
            confidence += 0.07  # Inconsistent performance needs analytics
        
        confidence = min(confidence, 0.99)
        
        template = (
            f"Your EngageScore of {score} shows solid potential! "
            f"Our Growth Analytics Pro provides detailed insights into what content resonates best, "
            f"optimal posting times, and audience behavior patterns. "
            f"Users typically see a 40% improvement in engagement within 60 days. "
            f"Book a free demo to see your custom analytics dashboard!"
        )
        
        reason = f"Moderate performance (score: {score}) with opportunity for optimization"
        if trend['consistency'] < 0.5:
            reason += " and inconsistent results indicating need for data-driven strategy"
        
        return {
            'product': product['name'],
            'product_id': 'growth_analytics',
            'description': product['description'],
            'price': product['price'],
            'confidence': round(confidence * 100, 1),
            'reason': reason,
            'template': template,
            'category': 'warm',
            'metrics': {
                'engagement_rate': round(avg_engagement * 100, 2),
                'score': score,
                'trend': trend['trend']
            }
        }
    
    def _recommend_content_optimizer(self, profile_data, score, avg_engagement, trend):
        """Recommend AI Content Optimizer (universal product)"""
        product = self.products['content_optimizer']
        
        confidence = 0.75  # Base confidence
        
        # Adjust based on inconsistency
        if trend['consistency'] < 0.6:
            confidence += 0.10
        
        confidence = min(confidence, 0.99)
        
        posts = profile_data.get('posts', [])
        best_post = max(posts, key=lambda p: p.get('likes', 0) + p.get('comments', 0)) if posts else None
        
        if best_post:
            best_engagement = best_post.get('likes', 0) + best_post.get('comments', 0)
            avg_post_engagement = sum(p.get('likes', 0) + p.get('comments', 0) for p in posts) / len(posts)
            potential = round((best_engagement / avg_post_engagement - 1) * 100)
            
            template = (
                f"Your best post got {best_engagement:,} interactions, but your average is only "
                f"{round(avg_post_engagement)}. That's {potential}% untapped potential! "
                f"Our AI Content Optimizer analyzes your top-performing content and suggests "
                f"improvements for every post. Get AI-powered recommendations in real-time."
            )
        else:
            template = (
                f"Leverage AI to optimize your content strategy. Our Content Optimizer analyzes "
                f"thousands of high-performing posts to suggest topics, formats, and timing that "
                f"will resonate with your audience."
            )
        
        reason = "AI-powered content optimization can improve consistency and performance"
        
        return {
            'product': product['name'],
            'product_id': 'content_optimizer',
            'description': product['description'],
            'price': product['price'],
            'confidence': round(confidence * 100, 1),
            'reason': reason,
            'template': template,
            'category': 'all',
            'metrics': {
                'engagement_rate': round(avg_engagement * 100, 2),
                'score': score,
                'trend': trend['trend']
            }
        }
