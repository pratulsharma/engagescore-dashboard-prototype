from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class EngagementAnalyzer:
    """AI-powered engagement analysis and scoring"""
    
    def __init__(self):
        pass
    
    def calculate_engage_score(self, profile_data):
        """
        Calculate EngageScore based on multiple engagement metrics
        
        Factors:
        - Likes ratio (likes/followers)
        - Comments ratio (comments/followers)
        - Comment-to-like ratio (quality of engagement)
        - Growth rate (trend over time)
        - Virality factor (posts exceeding threshold)
        """
        posts = profile_data.get('posts', [])
        followers = profile_data.get('followers', 1)
        
        if not posts or followers == 0:
            return 0
        
        # Take recent posts (last 5 or all available)
        recent_posts = sorted(posts, key=lambda x: x.get('date', ''), reverse=True)[:5]
        
        if not recent_posts:
            return 0
        
        # Calculate metrics
        total_likes = sum(p.get('likes', 0) for p in recent_posts)
        total_comments = sum(p.get('comments', 0) for p in recent_posts)
        
        avg_likes_ratio = (total_likes / len(recent_posts)) / followers
        avg_comments_ratio = (total_comments / len(recent_posts)) / followers
        
        # Comment-to-like ratio (higher is better - indicates quality engagement)
        comment_to_like_ratio = total_comments / max(total_likes, 1)
        
        # Growth rate (comparing first and last posts)
        if len(recent_posts) >= 2:
            recent_engagement = recent_posts[0].get('likes', 0) + recent_posts[0].get('comments', 0)
            old_engagement = recent_posts[-1].get('likes', 0) + recent_posts[-1].get('comments', 0)
            growth_rate = (recent_engagement - old_engagement) / max(old_engagement, 1)
        else:
            growth_rate = 0
        
        # Virality boost (posts with exceptional engagement)
        viral_threshold = followers * 0.05
        viral_posts = sum(1 for p in recent_posts 
                         if (p.get('likes', 0) + p.get('comments', 0)) > viral_threshold)
        virality_boost = 1 + (viral_posts * 0.2)
        
        # Calculate weighted score
        base_score = (
            0.35 * avg_likes_ratio +
            0.35 * avg_comments_ratio +
            0.15 * comment_to_like_ratio +
            0.15 * max(growth_rate, 0)
        )
        
        # Apply logarithmic scaling for follower count and virality boost
        import math
        follower_factor = math.log10(followers + 1)
        final_score = base_score * follower_factor * virality_boost * 100
        
        return min(round(final_score, 1), 100)  # Cap at 100
    
    def analyze_engagement_trend(self, posts):
        """Analyze engagement trend over time"""
        if not posts or len(posts) < 2:
            return {
                'trend': 'stable',
                'direction': 0,
                'consistency': 0
            }
        
        # Sort posts by date
        sorted_posts = sorted(posts, key=lambda x: x.get('date', ''))
        
        # Calculate engagement for each post
        engagements = [p.get('likes', 0) + p.get('comments', 0) for p in sorted_posts]
        
        # Calculate trend
        if len(engagements) >= 2:
            # Simple linear regression slope using basic math
            n = len(engagements)
            x = list(range(n))
            y = engagements
            
            if n > 1:
                # Calculate slope manually
                x_mean = sum(x) / n
                y_mean = sum(y) / n
                numerator = sum((x[i] - x_mean) * (y[i] - y_mean) for i in range(n))
                denominator = sum((x[i] - x_mean) ** 2 for i in range(n))
                slope = numerator / denominator if denominator != 0 else 0
                
                # Determine trend
                if slope > 100:
                    trend = 'growing'
                elif slope < -100:
                    trend = 'declining'
                else:
                    trend = 'stable'
                
                # Calculate consistency (inverse of coefficient of variation)
                import math
                mean_engagement = sum(engagements) / len(engagements)
                variance = sum((e - mean_engagement) ** 2 for e in engagements) / len(engagements)
                std_dev = math.sqrt(variance)
                consistency = 1 - (std_dev / max(mean_engagement, 1))
                consistency = max(0, min(consistency, 1))
                
                return {
                    'trend': trend,
                    'direction': float(slope),
                    'consistency': round(consistency, 2)
                }
        
        return {
            'trend': 'stable',
            'direction': 0,
            'consistency': 0.5
        }
    
    def calculate_avg_engagement_rate(self, profile_data):
        """Calculate average engagement rate"""
        posts = profile_data.get('posts', [])
        followers = profile_data.get('followers', 1)
        
        if not posts:
            return 0
        
        total_engagement = sum(p.get('likes', 0) + p.get('comments', 0) for p in posts)
        avg_engagement = total_engagement / len(posts)
        engagement_rate = avg_engagement / followers
        
        return round(engagement_rate, 4)
    
    def get_engagement_category(self, score, avg_engagement):
        """Categorize engagement level"""
        if score >= 70 and avg_engagement > 0.05:
            return 'hot'
        elif score < 40:
            return 'cold'
        else:
            return 'warm'
