# EngageScore Python Backend

AI-powered customer engagement analysis and product recommendation system for sales teams.

## Features

- **AI Engagement Scoring**: Machine learning-based scoring algorithm analyzing likes, comments, and engagement ratios
- **Trend Analysis**: Identifies growing, stable, or declining engagement patterns
- **Smart Recommendations**: Personalized product recommendations based on engagement metrics
- **MongoDB Integration**: Scalable NoSQL database for customer profiles and engagement data
- **RESTful API**: Clean API endpoints for frontend integration

## Tech Stack

- **Backend**: Python 3.8+ with Flask
- **Database**: MongoDB
- **AI/ML**: NumPy, scikit-learn, Pandas
- **API**: RESTful with Flask-CORS

## Setup

### Prerequisites

- Python 3.8 or higher
- MongoDB (local or cloud instance)
- pip

### Installation

1. **Run setup script**:
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

2. **Configure environment**:
   - Update `.env` with your MongoDB connection string
   - Default: `mongodb://localhost:27017/`

3. **Activate virtual environment**:
   ```bash
   source venv/bin/activate
   ```

4. **Seed database with sample data**:
   ```bash
   python seed_db.py
   ```

5. **Start the server**:
   ```bash
   python app.py
   ```

The API will be available at `http://localhost:3001`

## API Endpoints

### GET `/api/profiles`
Get all customer profiles with AI analysis

**Query Parameters**:
- `niche`: Filter by niche (e.g., Tech, Fashion)
- `min_score`: Minimum EngageScore
- `category`: Filter by category (hot/warm/cold)

**Response**:
```json
{
  "profiles": [
    {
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
      "recommendations": [...]
    }
  ],
  "count": 16
}
```

### GET `/api/profiles/<profile_id>`
Get detailed analysis for a single profile

### POST `/api/engagement/track`
Track new engagement activity

**Body**:
```json
{
  "profile_id": "123",
  "post_id": "456",
  "likes": 150,
  "comments": 25
}
```

### GET `/api/analytics/summary`
Get aggregate analytics across all profiles

### GET `/api/products`
Get available products for recommendations

## AI Engine

### EngageScore Calculation

The EngageScore algorithm considers:

1. **Likes Ratio** (35%): Average likes per post / followers
2. **Comments Ratio** (35%): Average comments per post / followers
3. **Quality Factor** (15%): Comment-to-like ratio (higher = better engagement quality)
4. **Growth Rate** (15%): Trend over recent posts
5. **Virality Boost**: Posts exceeding 5% of follower count

**Formula**:
```
EngageScore = (weighted_metrics × log10(followers + 1) × virality_boost) × 100
```

### Recommendation Engine

Analyzes profiles and suggests products based on:
- Engagement category (hot/warm/cold)
- Trend direction and consistency
- Performance metrics
- Confidence scoring (75-99%)

## Project Structure

```
backend-python/
├── app.py                      # Flask application & API routes
├── ai_engine.py               # AI scoring & trend analysis
├── recommendation_engine.py   # Product recommendation logic
├── database.py                # MongoDB connection manager
├── config.py                  # Configuration & settings
├── seed_db.py                # Database seeding script
├── requirements.txt          # Python dependencies
└── .env.example             # Environment variables template
```

## Development

### Running Tests
```bash
python -m pytest tests/
```

### Adding New Products

Edit `config.py` and add to the `PRODUCTS` dictionary:
```python
'new_product': {
    'name': 'Product Name',
    'description': 'Description',
    'price': 399,
    'for_hot_leads': True
}
```

Then implement recommendation logic in `recommendation_engine.py`.

## MongoDB Schema

### Profiles Collection
```javascript
{
  name: String,
  niche: String,
  followers: Number,
  platform: String,
  posts: [
    {
      post_id: String,
      date: String,
      likes: Number,
      comments: Number,
      content_type: String,
      last_updated: ISODate
    }
  ],
  created_at: ISODate,
  last_updated: ISODate
}
```

## License

MIT
