from flask import Flask, jsonify, request
from flask_cors import CORS
from ai_engine import EngagementAnalyzer
from recommendation_engine import RecommendationEngine
from config import Config
import logging
from datetime import datetime
import json
import os

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Initialize AI components
analyzer = EngagementAnalyzer()
recommender = RecommendationEngine()

# Load profiles from local JSON file
def load_profiles():
    """Load profiles from local JSON file"""
    json_path = os.path.join(os.path.dirname(__file__), 'profiles_data.json')
    try:
        with open(json_path, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        logger.error(f"profiles_data.json not found at {json_path}")
        return []
    except json.JSONDecodeError as e:
        logger.error(f"Error parsing JSON: {e}")
        return []

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'service': 'EngageScore API'
    })

@app.route('/api/profiles', methods=['GET'])
def get_profiles():
    """
    Get all customer profiles with AI-powered engagement scores and recommendations
    
    Query params:
    - niche: Filter by niche
    - min_score: Minimum EngageScore
    - category: hot/warm/cold
    """
    try:
        # Load profiles from JSON
        profiles = load_profiles()
        
        # Get query params
        niche = request.args.get('niche')
        min_score = request.args.get('min_score', type=float)
        category = request.args.get('category')
        
        # Apply niche filter
        if niche:
            profiles = [p for p in profiles if p.get('niche') == niche]
        
        # Process each profile with AI analysis
        enriched_profiles = []
        for profile in profiles:
            
            # Calculate EngageScore
            score = analyzer.calculate_engage_score(profile)
            avg_engagement = analyzer.calculate_avg_engagement_rate(profile)
            trend = analyzer.analyze_engagement_trend(profile.get('posts', []))
            
            # Get AI recommendations
            recommendations = recommender.get_recommendations(profile, score, avg_engagement)
            
            # Enrich profile data
            profile['score'] = score
            profile['avgEngagement'] = avg_engagement
            profile['trend'] = trend
            profile['recommendations'] = recommendations
            profile['category'] = analyzer.get_engagement_category(score, avg_engagement)
            
            # Apply filters
            if min_score and score < min_score:
                continue
            if category and profile['category'] != category:
                continue
            
            enriched_profiles.append(profile)
        
        # Sort by score (descending)
        enriched_profiles.sort(key=lambda x: x['score'], reverse=True)
        
        return jsonify({
            'profiles': enriched_profiles,
            'count': len(enriched_profiles),
            'timestamp': datetime.utcnow().isoformat()
        })
    
    except Exception as e:
        logger.error(f"Error fetching profiles: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/profiles/<profile_id>', methods=['GET'])
def get_profile(profile_id):
    """Get a single profile by ID with detailed analysis"""
    try:
        # Load profiles from JSON
        profiles = load_profiles()
        
        # Find profile by ID
        profile = next((p for p in profiles if p.get('_id') == profile_id), None)
        
        if not profile:
            return jsonify({'error': 'Profile not found'}), 404
        
        # Calculate metrics
        score = analyzer.calculate_engage_score(profile)
        avg_engagement = analyzer.calculate_avg_engagement_rate(profile)
        trend = analyzer.analyze_engagement_trend(profile.get('posts', []))
        recommendations = recommender.get_recommendations(profile, score, avg_engagement)
        
        profile['score'] = score
        profile['avgEngagement'] = avg_engagement
        profile['trend'] = trend
        profile['recommendations'] = recommendations
        profile['category'] = analyzer.get_engagement_category(score, avg_engagement)
        
        return jsonify(profile)
    
    except Exception as e:
        logger.error(f"Error fetching profile {profile_id}: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/engagement/track', methods=['POST'])
def track_engagement():
    """
    Track new engagement activity for a profile
    
    Body:
    {
        "profile_id": "123",
        "post_id": "456",
        "likes": 150,
        "comments": 25
    }
    """
    try:
        data = request.json
        profile_id = data.get('profile_id')
        post_id = data.get('post_id')
        
        # Load profiles
        profiles = load_profiles()
        
        # Find and update profile
        for profile in profiles:
            if profile.get('_id') == profile_id:
                for post in profile.get('posts', []):
                    if post.get('post_id') == post_id:
                        post['likes'] = data.get('likes', 0)
                        post['comments'] = data.get('comments', 0)
                        post['last_updated'] = datetime.utcnow().isoformat()
                        
                        # Note: In-memory update only, not persisted to file
                        return jsonify({
                            'success': True,
                            'message': 'Engagement tracked successfully (in-memory)'
                        })
        
        return jsonify({
            'success': False,
            'message': 'Profile or post not found'
        }), 404
    
    except Exception as e:
        logger.error(f"Error tracking engagement: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/analytics/summary', methods=['GET'])
def get_analytics_summary():
    """Get overall analytics summary across all profiles"""
    try:
        # Load profiles from JSON
        profiles = load_profiles()
        
        # Calculate aggregate statistics
        total_profiles = len(profiles)
        scores = []
        categories = {'hot': 0, 'warm': 0, 'cold': 0}
        
        for profile in profiles:
            score = analyzer.calculate_engage_score(profile)
            avg_engagement = analyzer.calculate_avg_engagement_rate(profile)
            category = analyzer.get_engagement_category(score, avg_engagement)
            
            scores.append(score)
            categories[category] += 1
        
        return jsonify({
            'total_profiles': total_profiles,
            'average_score': round(sum(scores) / len(scores), 1) if scores else 0,
            'categories': categories,
            'score_distribution': {
                'min': min(scores) if scores else 0,
                'max': max(scores) if scores else 0,
                'median': sorted(scores)[len(scores) // 2] if scores else 0
            }
        })
    
    except Exception as e:
        logger.error(f"Error getting analytics summary: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/products', methods=['GET'])
def get_products():
    """Get all available products"""
    return jsonify({
        'products': Config.PRODUCTS
    })

if __name__ == '__main__':
    try:
        # Check if profiles data exists
        profiles = load_profiles()
        logger.info(f"Loaded {len(profiles)} profiles from local JSON")
        
        # Start Flask app
        logger.info(f"Starting Flask server on port {Config.PORT}")
        app.run(
            host='0.0.0.0',
            port=Config.PORT,
            debug=Config.DEBUG
        )
    except Exception as e:
        logger.error(f"Failed to start server: {e}")
        raise
