# EngageScore Dashboard - GitHub Pages Deployment Guide

## 🚀 Live Demo

Once deployed, your dashboard will be available at:
**https://pratulsharma.github.io/engagescore-dashboard-prototype**

## 📋 Deployment Steps

### 1. Push to GitHub

First, commit and push all changes to GitHub:

```bash
git add .
git commit -m "Setup GitHub Pages deployment"
git push origin main
```

### 2. Enable GitHub Pages

1. Go to your repository: `https://github.com/pratulsharma/engagescore-dashboard-prototype`
2. Click on **Settings** tab
3. Scroll down to **Pages** section in the left sidebar
4. Under **Build and deployment**:
   - Source: Select **GitHub Actions**
5. The workflow will automatically run and deploy your site

### 3. Wait for Deployment

- Go to the **Actions** tab in your repository
- You'll see the "Deploy to GitHub Pages" workflow running
- Once it completes (green checkmark), your site is live!
- Click on the deployment URL or visit: `https://pratulsharma.github.io/engagescore-dashboard-prototype`

## 🎯 Features in Demo

✅ **22 Customer Profiles** with realistic engagement data  
✅ **Hot/Warm/Cold Lead Classification** based on AI scoring  
✅ **Interactive Filters** - Search, niche, score-based filtering  
✅ **Engagement Analytics** - Charts and trend analysis  
✅ **AI-Powered Recommendations** - Product suggestions for each lead  
✅ **Responsive Design** - Works on desktop and mobile  

## 🔧 Local Development

To run locally:

```bash
cd frontend
npm install
npm start
```

The app will run on `http://localhost:3000`

- In **development mode**: Tries to connect to Python backend at `localhost:3001`, falls back to mock data if unavailable
- In **production mode** (GitHub Pages): Uses built-in mock data directly

## 📊 Data Source

The demo uses `mockData.json` containing 22 profiles with:
- High engagement profiles (Hot Leads) - 10 profiles with score 70+
- Moderate engagement (Warm Leads) - 8 profiles with score 40-69
- Low engagement (Cold Leads) - 4 profiles with score <40

All scores are calculated client-side using the same AI algorithm as the Python backend.

## 🛠️ Tech Stack

- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Build Tool**: Create React App
- **Deployment**: GitHub Actions + GitHub Pages

## 📝 Notes

- The demo runs entirely in the browser (no backend needed)
- All engagement calculations happen client-side
- Data is loaded from a static JSON file
- Perfect for showcasing the dashboard UI and features

## 🔄 Updating the Demo

Any push to the `main` branch will automatically trigger a new deployment via GitHub Actions.

```bash
# Make changes
git add .
git commit -m "Update dashboard"
git push origin main

# Wait ~2-3 minutes for deployment to complete
```

## ❓ Troubleshooting

**Issue**: Workflow fails  
**Solution**: Check the Actions tab for error details. Ensure all dependencies are in `package.json`

**Issue**: Site shows 404  
**Solution**: Verify GitHub Pages is enabled with "GitHub Actions" as the source in Settings > Pages

**Issue**: Blank page after deployment  
**Solution**: Check browser console. The homepage URL in `package.json` must match your repo name

---

Made with ❤️ for sales teams
