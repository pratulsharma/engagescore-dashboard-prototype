# 🎯 EngageScore Dashboard - AI-Powered Sales Intelligence Platform

A comprehensive sales intelligence platform that helps sales teams identify and prioritize ideal customer profiles based on social media engagement metrics (likes, comments, engagement ratios). Built with React, Python Flask, MongoDB, and AI/ML for intelligent product recommendations.

## 🌟 Key Features

### For Sales Teams
- **AI-Powered Lead Scoring**: Automatic EngageScore calculation (0-100) based on multiple engagement factors
- **Smart Prioritization**: Categorizes leads as Hot (70+), Warm (40-69), or Cold (<40)
- **Engagement Tracking**: Monitor how customers' posts are performing over time
- **Trend Analysis**: Identify growing, declining, or stable engagement patterns
- **Product Recommendations**: AI suggests the best products for each customer with confidence scores
- **Sales Pitch Generator**: One-click copy of personalized outreach messages

### Analytics & Insights
- **Engagement Timeline**: Visual representation of customer activity
- **Content Type Analysis**: See which content formats perform best
- **Trend Indicators**: Real-time signals for engagement momentum
- **Consistency Scoring**: Measure reliability of engagement performance
- **Filtering & Search**: Find ideal customers by niche, score range, or category

## 🏗️ Architecture

```
┌─────────────────┐
│   React UI      │  ← Modern dashboard with real-time filtering
│  (TypeScript)   │
└────────┬────────┘
         │
         │ REST API
         │
┌────────▼────────┐
│  Flask Backend  │  ← Python API with AI/ML engine
│   (Python 3.8+) │
└────────┬────────┘
         │
         │ PyMongo
         │
┌────────▼────────┐
│    MongoDB      │  ← NoSQL database for profiles & posts
└─────────────────┘
```

## 📊 AI/ML Components

### 1. **EngageScore Algorithm**
```
EngageScore = (weighted_metrics × log10(followers + 1) × virality_boost) × 100

Where weighted_metrics =
  35% × (avg_likes / followers) +
  35% × (avg_comments / followers) +
  15% × (comments / likes ratio) +
  15% × growth_rate
```

### 2. **Recommendation Engine**
- Analyzes engagement category, trends, and consistency
- Suggests 1-3 products per customer with 75-99% confidence scores
- Personalizes sales messages based on customer data
- Products: Reach Booster, Engagement Kickstart, Growth Analytics, Content Optimizer

### 3. **Trend Analysis**
- Linear regression for engagement direction
- Coefficient of variation for consistency
- Historical comparison for growth/decline detection

## 🚀 Quick Start

### Prerequisites
- Node.js 14+ and npm
- Python 3.8+
- MongoDB (local or cloud - MongoDB Atlas)

### Installation

#### 1. Clone and Setup
```bash
git clone <repository-url>
cd engagescore-dashboard-prototype
```

#### 2. Backend Setup (Python)
```bash
cd backend-python

# Run setup script
chmod +x setup.sh
./setup.sh

# Or manual setup:
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI

# Seed database with sample data
python seed_db.py

# Start backend
python app.py
```

Backend runs on: `http://localhost:3001`

#### 3. Frontend Setup (React)
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend runs on: `http://localhost:3000`

### MongoDB Setup Options

**Option A: Local MongoDB**
```bash
# Install MongoDB (macOS with Homebrew)
brew install mongodb-community
brew services start mongodb-community

# Use default URI in .env
MONGODB_URI=mongodb://localhost:27017/
```

**Option B: MongoDB Atlas (Cloud)**
1. Create free account at [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get connection string
4. Update `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

## 📁 Project Structure

```
engagescore-dashboard-prototype/
├── frontend/                          # React TypeScript frontend
│   ├── src/
│   │   ├── App.tsx                   # Main dashboard component
│   │   ├── components/
│   │   │   ├── DetailedProfile.tsx   # Detailed customer view
│   │   │   └── ProfileCard.tsx       # Individual profile card
│   │   ├── App.css                   # Custom styling
│   │   └── index.css                 # Tailwind CSS
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── backend-python/                    # Python Flask backend
│   ├── app.py                        # Flask API & routes
│   ├── ai_engine.py                  # AI scoring & analysis
│   ├── recommendation_engine.py      # Product recommendations
│   ├── database.py                   # MongoDB connection
│   ├── config.py                     # Configuration
│   ├── seed_db.py                    # Database seeding
│   ├── requirements.txt              # Python dependencies
│   ├── setup.sh                      # Setup script
│   └── README.md                     # Backend documentation
│
└── backend/                          # (Legacy Node.js - optional)
```

## 🔌 API Endpoints

### GET `/api/profiles`
Get all customer profiles with AI analysis

**Query Parameters:**
- `niche`: Filter by industry (e.g., Tech, Fashion)
- `min_score`: Minimum EngageScore threshold
- `category`: Filter by hot/warm/cold

**Response:**
```json
{
  "profiles": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Sarah Chen",
      "niche": "Tech",
      "followers": 15000,
      "score": 78.5,
      "avgEngagement": 0.045,
      "category": "hot",
      "trend": {
        "trend": "growing",
        "direction": 125.3,
        "consistency": 0.82
      },
      "recommendations": [...],
      "posts": [...]
    }
  ],
  "count": 16
}
```

### GET `/api/profiles/<id>`
Get detailed analysis for a single profile

### POST `/api/engagement/track`
Track new engagement activity
```json
{
  "profile_id": "507f1f77bcf86cd799439011",
  "post_id": "post_123",
  "likes": 150,
  "comments": 25
}
```

### GET `/api/analytics/summary`
Get aggregate analytics across all profiles

### GET `/api/products`
Get available products for recommendations

## 🎨 Dashboard Features

### Main Dashboard
- **Stats Overview**: Total profiles, hot/warm/cold lead counts, average score
- **Advanced Filtering**: Search, niche, score range, sort options
- **Profile Cards**: Compact view with key metrics and primary recommendation
- **Visual Indicators**: Trend arrows, engagement rates, consistency scores

### Detailed Profile View
- **Engagement Timeline**: Line chart showing likes/comments over time
- **Content Type Analysis**: Bar chart of post formats (image, video, etc.)
- **Recent Posts**: List of latest 5 posts with metrics
- **All Recommendations**: Full list of AI-suggested products with confidence scores
- **Copy Sales Pitches**: One-click copy of personalized outreach messages

## 🧠 AI Recommendations

### Product Catalog

1. **Reach Booster Ads** ($499)
   - For: Hot leads (high engagement)
   - Purpose: Amplify success with targeted advertising
   - Confidence: 85-95%

2. **Engagement Kickstart Kit** ($299)
   - For: Cold leads (low engagement)
   - Purpose: Spark conversations with content templates
   - Confidence: 82-90%

3. **Growth Analytics Pro** ($399)
   - For: Warm leads (moderate engagement)
   - Purpose: Optimize strategy with data insights
   - Confidence: 80-88%

4. **AI Content Optimizer** ($349)
   - For: All customers
   - Purpose: Improve post performance with AI suggestions
   - Confidence: 75-85%

## 🔧 Configuration

### Backend Configuration (`backend-python/config.py`)
```python
ENGAGEMENT_THRESHOLD_HOT = 0.05      # 5% for hot leads
ENGAGEMENT_THRESHOLD_COLD = 0.02     # 2% for cold leads
VIRALITY_THRESHOLD = 0.05            # 5% for viral posts
```

### Frontend Configuration
Update API URL in `frontend/src/App.tsx` or use environment variable:
```typescript
const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
```

## 📈 Sample Data

The seed script (`backend-python/seed_db.py`) generates:
- 16 diverse customer profiles
- Various niches (Tech, Fashion, Fitness, Food, etc.)
- Follower counts from 500 to 150,000
- 8-15 posts per profile
- Different engagement levels (low, medium, high, viral)

## 🛠️ Development

### Adding New Products
1. Add product to `config.py`:
```python
'new_product': {
    'name': 'Product Name',
    'description': 'Description',
    'price': 399
}
```

2. Implement recommendation logic in `recommendation_engine.py`:
```python
def _recommend_new_product(self, profile_data, score, avg_engagement, trend):
    # Your recommendation logic
    return recommendation_dict
```

### Customizing EngageScore
Modify weights in `ai_engine.py`:
```python
base_score = (
    0.35 * avg_likes_ratio +      # Adjust weights
    0.35 * avg_comments_ratio +
    0.15 * comment_to_like_ratio +
    0.15 * growth_rate
)
```

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running: `brew services list`
- Verify Python virtual environment is activated
- Check port 3001 is not in use: `lsof -i :3001`

### Frontend can't connect to backend
- Ensure backend is running on port 3001
- Check CORS settings in `backend-python/app.py`
- Verify API URL in frontend code

### Database connection errors
- Check MongoDB URI in `.env`
- For MongoDB Atlas, ensure IP is whitelisted
- Verify database user has read/write permissions

## 📝 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📧 Support

For issues and questions, please open a GitHub issue or contact the development team.

---

**Built with ❤️ for Sales Teams**
