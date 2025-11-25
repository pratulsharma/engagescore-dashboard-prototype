"""
Seed script to populate MongoDB with sample customer profiles and engagement data
"""
from database import get_database
from datetime import datetime, timedelta
import random
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Sample data
NICHES = [
    'Tech', 'Fashion', 'Fitness', 'Food', 'Travel', 'Business', 
    'Education', 'Entertainment', 'Finance', 'Healthcare', 'Marketing',
    'Design', 'Gaming', 'Beauty', 'Real Estate', 'Automotive'
]

NAMES = [
    'Sarah Chen', 'Mike Johnson', 'Emily Rodriguez', 'David Park',
    'Jessica Taylor', 'Ryan Anderson', 'Lisa Wang', 'Chris Martinez',
    'Amanda Smith', 'Kevin Brown', 'Sophia Lee', 'James Wilson',
    'Rachel Green', 'Tom Harris', 'Maya Patel', 'Alex Thompson',
    'Jordan Williams', 'Olivia Davis', 'Ethan Moore', 'Ava Garcia',
    'Noah Martin', 'Isabella Jackson', 'Lucas Thompson', 'Mia White',
    'Mason Harris', 'Charlotte Lewis', 'Liam Walker', 'Amelia Hall',
    'William Allen', 'Harper Young', 'Benjamin King', 'Evelyn Wright',
    'Daniel Lopez', 'Abigail Hill', 'Michael Scott', 'Emily Turner',
    'Alexander Adams', 'Sofia Nelson', 'Henry Carter', 'Scarlett Mitchell',
    'Sebastian Perez', 'Luna Roberts', 'Jack Campbell', 'Aria Phillips',
    'Owen Evans', 'Chloe Edwards', 'Samuel Collins', 'Grace Stewart',
    'Leo Morris', 'Zoe Rogers', 'Nathan Reed', 'Lily Cook',
    'Caleb Bailey', 'Hannah Rivera', 'Ryan Cooper', 'Ella Richardson'
]

def generate_posts(num_posts=10, followers=1000, engagement_level='medium'):
    """Generate sample posts with varying engagement"""
    posts = []
    base_date = datetime.now() - timedelta(days=90)
    
    # Engagement multipliers based on level
    # These rates determine the EngageScore:
    # - Hot leads (70+): need high/viral engagement (5%+)
    # - Warm leads (40-69): need medium engagement (2-4%)
    # - Cold leads (<40): low engagement (<2%)
    multipliers = {
        'low': (0.005, 0.018),     # 0.5% - 1.8% engagement → Cold leads
        'medium': (0.020, 0.045),   # 2% - 4.5% engagement → Warm leads
        'high': (0.050, 0.085),     # 5% - 8.5% engagement → Hot leads
        'viral': (0.090, 0.180)     # 9% - 18% engagement → Hot leads (viral)
    }
    
    min_mult, max_mult = multipliers.get(engagement_level, multipliers['medium'])
    
    for i in range(num_posts):
        post_date = base_date + timedelta(days=i * 9)
        
        # Add some randomness and trend
        trend_factor = 1 + (i / num_posts) * random.uniform(-0.3, 0.5)  # Growth or decline
        engagement_rate = random.uniform(min_mult, max_mult) * trend_factor
        
        total_engagement = int(followers * engagement_rate)
        
        # Comments are typically 10-30% of likes
        comments = int(total_engagement * random.uniform(0.1, 0.3))
        likes = total_engagement - comments
        
        posts.append({
            'post_id': f'post_{i+1}',
            'date': post_date.strftime('%Y-%m-%d'),
            'likes': max(likes, 0),
            'comments': max(comments, 0),
            'content_type': random.choice(['image', 'video', 'carousel', 'text']),
            'last_updated': datetime.utcnow().isoformat()
        })
    
    return posts

def seed_profiles():
    """Seed the database with sample profiles"""
    try:
        db = get_database()
        profiles_collection = db['profiles']
        
        # Clear existing data
        profiles_collection.delete_many({})
        logger.info("Cleared existing profiles")
        
        profiles = []
        
        # Create diverse profiles with controlled distribution
        # We want a good mix of hot/warm/cold leads for realistic sales scenarios
        total_profiles = len(NAMES)
        
        # Distribution targets: 25% hot, 50% warm, 25% cold
        # This gives sales teams plenty of quality leads to work with
        hot_count = int(total_profiles * 0.25)
        warm_count = int(total_profiles * 0.50)
        cold_count = total_profiles - hot_count - warm_count
        
        # Create engagement level distribution
        # Hot leads need high/viral engagement to score 70+
        # Warm leads need medium engagement to score 40-69
        # Cold leads need low engagement to score <40
        engagement_distribution = (
            ['viral'] * (hot_count // 2) +      # Half of hot leads are viral
            ['high'] * (hot_count - hot_count // 2) +  # Rest are high engagement
            ['medium'] * warm_count +            # All warm leads get medium engagement
            ['low'] * cold_count                 # Cold leads get low engagement
        )
        random.shuffle(engagement_distribution)
        
        # Vary follower counts more realistically with better distribution
        # Mix of small, medium, and large accounts
        follower_options = []
        
        # Small accounts (500-5K): 40% of profiles
        small_accounts = [random.randint(500, 5000) for _ in range(int(total_profiles * 0.4))]
        
        # Medium accounts (5K-50K): 40% of profiles  
        medium_accounts = [random.randint(5000, 50000) for _ in range(int(total_profiles * 0.4))]
        
        # Large accounts (50K-250K): 20% of profiles
        large_accounts = [random.randint(50000, 250000) for _ in range(total_profiles - len(small_accounts) - len(medium_accounts))]
        
        follower_options = small_accounts + medium_accounts + large_accounts
        random.shuffle(follower_options)
        
        for i, name in enumerate(NAMES):
            niche = random.choice(NICHES)
            followers = follower_options[i % len(follower_options)]
            engagement_level = engagement_distribution[i % len(engagement_distribution)]
            
            # Generate posts with more variety (12-25 posts per profile)
            num_posts = random.randint(12, 25)  # More posts for better trend analysis
            posts = generate_posts(num_posts, followers, engagement_level)
            
            # Add some metadata for richer profiles
            bio = f"{niche} expert with {followers:,} followers"
            if engagement_level in ['high', 'viral']:
                bio += " | High engagement rate | Growing audience"
            elif engagement_level == 'medium':
                bio += " | Steady engagement | Consistent posting"
            else:
                bio += " | Building community | Room for growth"
            
            profile = {
                'name': name,
                'niche': niche,
                'followers': followers,
                'posts': posts,
                'platform': 'LinkedIn',
                'bio': bio,
                'engagement_level': engagement_level,  # For debugging/analysis
                'created_at': datetime.utcnow().isoformat(),
                'last_updated': datetime.utcnow().isoformat()
            }
            
            profiles.append(profile)
        
        # Insert profiles
        result = profiles_collection.insert_many(profiles)
        logger.info(f"Inserted {len(result.inserted_ids)} profiles")
        
        # Print summary with categorization
        hot_profiles = []
        warm_profiles = []
        cold_profiles = []
        
        for profile in profiles:
            total_engagement = sum(p['likes'] + p['comments'] for p in profile['posts'])
            avg_engagement_rate = (total_engagement / len(profile['posts'])) / profile['followers']
            
            # Estimate category (will be calculated accurately by AI engine)
            if avg_engagement_rate > 0.05:
                category = "🔥 HOT"
                hot_profiles.append(profile['name'])
            elif avg_engagement_rate > 0.02:
                category = "📊 WARM"
                warm_profiles.append(profile['name'])
            else:
                category = "📉 COLD"
                cold_profiles.append(profile['name'])
            
            logger.info(
                f"{category} | {profile['name']} | "
                f"{profile['niche']} | "
                f"{profile['followers']:,} followers | "
                f"{len(profile['posts'])} posts | "
                f"Engagement: {avg_engagement_rate*100:.2f}%"
            )
        
        # Print distribution summary
        logger.info(f"\n{'='*60}")
        logger.info(f"📊 PROFILE DISTRIBUTION SUMMARY")
        logger.info(f"{'='*60}")
        logger.info(f"🔥 Hot Leads: {len(hot_profiles)} profiles ({len(hot_profiles)/total_profiles*100:.1f}%)")
        logger.info(f"📊 Warm Leads: {len(warm_profiles)} profiles ({len(warm_profiles)/total_profiles*100:.1f}%)")
        logger.info(f"📉 Cold Leads: {len(cold_profiles)} profiles ({len(cold_profiles)/total_profiles*100:.1f}%)")
        logger.info(f"{'='*60}\n")
        
        return True
    
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        return False

if __name__ == '__main__':
    logger.info("Starting database seeding...")
    success = seed_profiles()
    
    if success:
        logger.info("✅ Database seeded successfully!")
    else:
        logger.error("❌ Failed to seed database")
