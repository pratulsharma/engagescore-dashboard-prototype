import os

class Config:
    MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/')
    DATABASE_NAME = os.getenv('DATABASE_NAME', 'engagescore_db')
    PORT = int(os.getenv('PORT', 3001))
    DEBUG = os.getenv('FLASK_ENV', 'development') == 'development'
    
    # AI Model Parameters
    ENGAGEMENT_THRESHOLD_HOT = 0.05  # 5% engagement rate for hot leads
    ENGAGEMENT_THRESHOLD_COLD = 0.02  # 2% engagement rate for cold leads
    VIRALITY_THRESHOLD = 0.05  # Post considered viral if engagement > 5% of followers
    
    # Product Recommendations
    PRODUCTS = {
        'reach_booster': {
            'name': 'Reach Booster Ads',
            'description': 'Amplify your already-strong engagement with targeted advertising',
            'price': 499,
            'for_hot_leads': True
        },
        'engagement_kickstart': {
            'name': 'Engagement Kickstart Kit',
            'description': 'Spark conversations with proven content templates and strategies',
            'price': 299,
            'for_cold_leads': True
        },
        'growth_analytics': {
            'name': 'Growth Analytics Pro',
            'description': 'Deep-dive analytics to optimize your engagement strategy',
            'price': 399,
            'for_warm_leads': True
        },
        'content_optimizer': {
            'name': 'AI Content Optimizer',
            'description': 'AI-powered suggestions to improve post performance',
            'price': 349,
            'for_all': True
        }
    }
