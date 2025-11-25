# 🚀 EngageScore Dashboard - Setup & Usage Guide

## ✅ What Has Been Built

A complete AI-powered sales intelligence platform with:

### Backend (Python Flask + MongoDB)
- ✅ Flask REST API with 6 endpoints
- ✅ AI-powered engagement scoring algorithm
- ✅ ML-based product recommendation engine
- ✅ Trend analysis (growing/declining/stable)
- ✅ MongoDB integration with proper schema
- ✅ 50+ sample customer profiles with realistic data

### Frontend (React + TypeScript)
- ✅ Modern dashboard with Tailwind CSS
- ✅ **Clickable stat cards** for instant filtering (Hot/Warm/Cold leads)
- ✅ Advanced filtering (search, niche, score, sort)
- ✅ Detailed profile view with charts and analytics
- ✅ AI recommendation display with confidence scores
- ✅ One-click sales pitch copying
- ✅ Engagement trend visualization

### Data Distribution (50+ Profiles)
- 🔥 **Hot Leads (25%)**: High engagement, ready for upselling
- 📊 **Warm Leads (50%)**: Good potential, nurture and optimize
- 📉 **Cold Leads (25%)**: Need engagement kickstart

---

## 🎯 Quick Start (Choose One)

### Option 1: Automated Start (Easiest)
```bash
cd /Users/p/engagement/engagescore-dashboard-prototype
chmod +x start.sh
./start.sh
```
This will:
1. Setup Python backend with virtual environment
2. Install all dependencies
3. Seed MongoDB with 50+ profiles
4. Start backend on port 3001
5. Start frontend on port 3000

### Option 2: Manual Start (More Control)

#### Step 1: Start MongoDB
```bash
# If using Homebrew
brew services start mongodb-community

# Or run manually
mongod --dbpath /path/to/data
```

#### Step 2: Setup & Start Backend
```bash
cd backend-python

# First time setup
chmod +x setup.sh
./setup.sh

# Or manual setup:
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env

# Seed database with 50+ profiles
python seed_db.py

# Start backend
python app.py
```

Backend runs at: **http://localhost:3001**

#### Step 3: Start Frontend
```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 📊 Database - What You'll Get

### 50+ Customer Profiles Including:

#### 🔥 Hot Leads (~12-13 profiles)
- High engagement rates (5-18%)
- Growing follower engagement
- Score: 70-100
- **Products**: Reach Booster Ads, Content Optimizer

Example profiles:
- Tech influencers with viral posts
- Fashion bloggers with engaged communities
- Business leaders with consistent interaction

#### 📊 Warm Leads (~25 profiles)
- Moderate engagement (2-4.5%)
- Stable performance
- Score: 40-69
- **Products**: Growth Analytics Pro, Content Optimizer

Example profiles:
- Fitness coaches building audience
- Food bloggers with regular engagement
- Marketing professionals with steady growth

#### 📉 Cold Leads (~12-13 profiles)
- Low engagement (<2%)
- Needs improvement
- Score: 0-39
- **Products**: Engagement Kickstart Kit

Example profiles:
- New accounts building presence
- Accounts with declining engagement
- Profiles needing content strategy

### 16 Different Niches
Tech, Fashion, Fitness, Food, Travel, Business, Education, Entertainment, Finance, Healthcare, Marketing, Design, Gaming, Beauty, Real Estate, Automotive

### Follower Range
- Small: 500 - 5,000 followers (40%)
- Medium: 5,000 - 50,000 followers (40%)
- Large: 50,000 - 250,000 followers (20%)

---

## 🎨 Using the Dashboard

### 1. **Clickable Stats Cards** (NEW!)
Click on any stat card to filter instantly:
- **Total Profiles**: Shows all profiles
- **Hot Leads 🔥**: Filters to score 70+
- **Warm Leads 📊**: Filters to score 40-69
- **Cold Leads 📉**: Filters to score <40

Active filter is highlighted with colored border and ring.

### 2. **Advanced Filters**
- **Search**: Find profiles by name
- **Niche**: Filter by industry
- **Score Range**: Hot/Warm/Cold categories
- **Sort**: By score, engagement rate, or followers

### 3. **Profile Cards**
Each card shows:
- EngageScore with category badge
- Trend indicator (📈 growing, ➡️ stable, 📉 declining)
- Engagement metrics (rate, posts, consistency)
- Mini engagement chart
- Primary AI recommendation with confidence %
- "View Detailed Analysis" button

### 4. **Detailed Profile View**
Click "View Detailed Analysis" to see:
- Full engagement timeline chart
- Content type distribution
- All AI recommendations (up to 3)
- Recent posts list
- Sales pitches for each product

### 5. **AI Recommendations**
Each recommendation includes:
- Product name and price
- Confidence score (75-99%)
- Reasoning based on data
- Personalized sales pitch
- One-click copy button

---

## 🔄 Reseed Database (Add Fresh Data)

If you want to regenerate profiles with new random data:

```bash
cd backend-python
chmod +x reseed.sh
./reseed.sh
```

Or manually:
```bash
cd backend-python
source venv/bin/activate
python seed_db.py
```

The script will:
1. Clear existing profiles
2. Generate 50+ new profiles
3. Show distribution summary
4. List all profiles with categories

---

## 🛠️ API Endpoints

### GET `/api/profiles`
Get all profiles with AI analysis
```bash
curl http://localhost:3001/api/profiles
```

**Filters:**
- `?niche=Tech` - Filter by niche
- `?min_score=70` - Minimum score
- `?category=hot` - Hot/warm/cold

### GET `/api/profiles/<id>`
Get single profile details
```bash
curl http://localhost:3001/api/profiles/507f1f77bcf86cd799439011
```

### POST `/api/engagement/track`
Track new post engagement
```bash
curl -X POST http://localhost:3001/api/engagement/track \
  -H "Content-Type: application/json" \
  -d '{
    "profile_id": "507f1f77bcf86cd799439011",
    "post_id": "post_123",
    "likes": 150,
    "comments": 25
  }'
```

### GET `/api/analytics/summary`
Get overall statistics
```bash
curl http://localhost:3001/api/analytics/summary
```

---

## 🧪 Testing the Features

### 1. Test Click-to-Filter
1. Open http://localhost:3000
2. Click "Hot Leads 🔥" card
3. See only high-scoring profiles (70+)
4. Click "Total Profiles" to reset

### 2. Test Search & Filter
1. Search for a name (e.g., "Sarah")
2. Select a niche (e.g., "Tech")
3. Choose score range
4. See combined filters in action

### 3. Test Detailed View
1. Click "View Detailed Analysis" on any card
2. See engagement timeline chart
3. View all AI recommendations
4. Copy a sales pitch
5. Close modal

### 4. Test AI Recommendations
1. Find a Hot lead (green badge)
   - Should recommend "Reach Booster Ads"
2. Find a Cold lead (red badge)
   - Should recommend "Engagement Kickstart Kit"
3. Find a Warm lead (yellow badge)
   - Should recommend "Growth Analytics Pro"

---

## 📁 Project Structure

```
engagescore-dashboard-prototype/
│
├── backend-python/              # Python Flask Backend
│   ├── app.py                  # Main API server
│   ├── ai_engine.py            # EngageScore algorithm
│   ├── recommendation_engine.py # Product recommendations
│   ├── database.py             # MongoDB connection
│   ├── config.py               # Settings
│   ├── seed_db.py              # Database seeding (50+ profiles)
│   ├── requirements.txt        # Python packages
│   ├── setup.sh               # First-time setup
│   └── reseed.sh              # Refresh database
│
├── frontend/                    # React Frontend
│   ├── src/
│   │   ├── App.tsx            # Main dashboard (with clickable cards)
│   │   ├── components/
│   │   │   ├── DetailedProfile.tsx  # Detailed view modal
│   │   │   └── ProfileCard.tsx      # Profile card (legacy)
│   │   ├── App.css            # Custom styles
│   │   └── index.css          # Tailwind CSS
│   └── package.json
│
├── start.sh                    # Quick start script
├── docker-compose.yml          # Docker setup (optional)
└── README.md                   # Full documentation
```

---

## 🎓 Key Concepts

### EngageScore Algorithm
```
Score = (weighted_metrics × log10(followers + 1) × virality_boost) × 100

Weighted Metrics:
- 35% Likes ratio (likes per post / followers)
- 35% Comments ratio (comments per post / followers)
- 15% Quality factor (comments/likes ratio)
- 15% Growth rate (trend over time)
```

### Lead Categories
- **Hot (70+)**: High engagement, ready to buy premium products
- **Warm (40-69)**: Moderate engagement, needs optimization
- **Cold (<40)**: Low engagement, needs kickstart

### Trend Analysis
- **📈 Growing**: Positive momentum, increasing engagement
- **➡️ Stable**: Consistent performance, predictable
- **📉 Declining**: Losing engagement, needs intervention

---

## ⚙️ Configuration

### Backend (.env)
```bash
MONGODB_URI=mongodb://localhost:27017/
DATABASE_NAME=engagescore_db
PORT=3001
FLASK_ENV=development
```

### Engagement Thresholds (config.py)
```python
ENGAGEMENT_THRESHOLD_HOT = 0.05   # 5% for hot leads
ENGAGEMENT_THRESHOLD_COLD = 0.02  # 2% for cold leads
VIRALITY_THRESHOLD = 0.05         # 5% for viral posts
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB is running
brew services list

# Check port 3001
lsof -i :3001

# Activate virtual environment
cd backend-python
source venv/bin/activate
python app.py
```

### Frontend connection error
1. Verify backend is running: http://localhost:3001/health
2. Check browser console for errors
3. Clear browser cache and reload

### No profiles showing
```bash
# Reseed database
cd backend-python
source venv/bin/activate
python seed_db.py
```

### MongoDB connection issues
```bash
# Start MongoDB
brew services start mongodb-community

# Check if running
ps aux | grep mongod

# Or use MongoDB Atlas (cloud)
# Update .env with Atlas connection string
```

---

## 📚 Next Steps

1. **Customize Products**: Edit `backend-python/config.py`
2. **Adjust Scoring**: Modify weights in `ai_engine.py`
3. **Add Features**: Extend API endpoints in `app.py`
4. **Styling**: Update Tailwind classes in React components
5. **Deploy**: Use Docker Compose for production

---

## 🎉 You're Ready!

Your complete AI-powered sales intelligence platform is ready with:
- ✅ 50+ realistic customer profiles
- ✅ Clickable filtering on stat cards
- ✅ Advanced search and filters
- ✅ AI-powered recommendations
- ✅ Engagement tracking
- ✅ Beautiful, professional UI

**Start the application and begin analyzing your leads!**

```bash
./start.sh
# Then open http://localhost:3000
```
