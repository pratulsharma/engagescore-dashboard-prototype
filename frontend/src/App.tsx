import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DetailedProfile from './components/DetailedProfile';
import mockDataRaw from './mockData.json';
import { calculateEngagementScore, calculateAvgEngagement, getCategory, generateRecommendations, analyzeTrend } from './utils/scoreCalculator';
import './App.css';

interface Post {
  post_id: string;
  likes: number;
  comments: number;
  date: string;
  content_type?: string;
  last_updated?: string;
}

interface Recommendation {
  product: string;
  product_id: string;
  description: string;
  price: number;
  confidence: number;
  reason: string;
  template: string;
  category: string;
  metrics: {
    engagement_rate: number;
    score: number;
    trend: string;
  };
}

interface Trend {
  trend: 'growing' | 'declining' | 'stable';
  direction: number;
  consistency: number;
}

interface Profile {
  _id: string;
  name: string;
  niche: string;
  followers: number;
  posts: Post[];
  score: number;
  avgEngagement: number;
  trend: Trend;
  recommendations: Recommendation[];
  category: 'hot' | 'warm' | 'cold';
  platform?: string;
}

function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [nicheFilter, setNicheFilter] = useState<string>('all');
  const [scoreFilter, setScoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'score' | 'engagement' | 'followers'>('score');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  useEffect(() => {
    // Check if we're in demo mode (GitHub Pages) or have backend available
    const isDemoMode = process.env.NODE_ENV === 'production' || window.location.hostname.includes('github.io');
    
    if (isDemoMode) {
      // Use local mock data for GitHub Pages demo
      const enrichedProfiles = mockDataRaw.map((profile: any) => {
        const score = calculateEngagementScore(profile);
        const avgEngagement = calculateAvgEngagement(profile);
        const category = getCategory(score, avgEngagement);
        const trend = analyzeTrend(profile.posts);
        const recommendations = generateRecommendations({ ...profile, avgEngagement }, score);
        
        return {
          ...profile,
          score,
          avgEngagement,
          category,
          trend,
          recommendations
        };
      });
      setProfiles(enrichedProfiles);
      setLoading(false);
    } else {
      // Use backend API for local development
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
      axios.get(`${apiUrl}/api/profiles`)
        .then(res => {
          setProfiles(res.data.profiles);
          setLoading(false);
        })
        .catch(err => {
          console.error('Backend not available, using mock data:', err);
          // Fallback to mock data if backend fails
          const enrichedProfiles = mockDataRaw.map((profile: any) => {
            const score = calculateEngagementScore(profile);
            const avgEngagement = calculateAvgEngagement(profile);
            const category = getCategory(score, avgEngagement);
            const trend = analyzeTrend(profile.posts);
            const recommendations = generateRecommendations({ ...profile, avgEngagement }, score);
            
            return {
              ...profile,
              score,
              avgEngagement,
              category,
              trend,
              recommendations
            };
          });
          setProfiles(enrichedProfiles);
          setLoading(false);
        });
    }
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  // Get unique niches for filter
  const niches = ['all', ...Array.from(new Set(profiles.map(p => p.niche)))];

  // Filter and sort profiles
  const filteredProfiles = profiles
    .filter(profile => {
      const matchesSearch = profile.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesNiche = nicheFilter === 'all' || profile.niche === nicheFilter;
      const matchesScore = 
        scoreFilter === 'all' ||
        (scoreFilter === 'hot' && profile.score >= 70) ||
        (scoreFilter === 'warm' && profile.score >= 40 && profile.score < 70) ||
        (scoreFilter === 'cold' && profile.score < 40);
      return matchesSearch && matchesNiche && matchesScore;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'engagement') return (b.avgEngagement || 0) - (a.avgEngagement || 0);
      if (sortBy === 'followers') return b.followers - a.followers;
      return 0;
    });

  // Calculate stats
  const stats = {
    total: profiles.length,
    hot: profiles.filter(p => p.score >= 70).length,
    warm: profiles.filter(p => p.score >= 40 && p.score < 70).length,
    cold: profiles.filter(p => p.score < 40).length,
    avgScore: profiles.length > 0 ? Math.round(profiles.reduce((sum, p) => sum + p.score, 0) / profiles.length) : 0
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading EngageScore Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">EngageScore Dashboard</h1>
              <p className="text-gray-600 mt-1">AI-Powered Social Engagement Scoring for Sales Teams</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">Average Score</p>
                <p className="text-2xl font-bold text-blue-600">{stats.avgScore}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards - Clickable for filtering */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div 
            onClick={() => {
              setScoreFilter('all');
              setNicheFilter('all');
              setSearchTerm('');
            }}
            className={`bg-white rounded-lg shadow-sm p-4 border-2 cursor-pointer transition-all hover:shadow-md ${
              scoreFilter === 'all' && nicheFilter === 'all' && !searchTerm
                ? 'border-blue-500 ring-2 ring-blue-200'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Profiles</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
                <p className="text-xs text-blue-600 mt-1 font-medium">👆 Click to show all</p>
              </div>
              <div className="bg-blue-100 rounded-full p-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>
          
          <div 
            onClick={() => setScoreFilter('hot')}
            className={`bg-white rounded-lg shadow-sm p-4 border-2 cursor-pointer transition-all hover:shadow-md ${
              scoreFilter === 'hot' 
                ? 'border-green-500 ring-2 ring-green-200' 
                : 'border-green-200 hover:border-green-400'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hot Leads 🔥</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{stats.hot}</p>
                <p className="text-xs text-green-600 mt-1 font-medium">Score 70+ • Click to filter</p>
              </div>
              <div className="bg-green-100 rounded-full p-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          <div 
            onClick={() => setScoreFilter('warm')}
            className={`bg-white rounded-lg shadow-sm p-4 border-2 cursor-pointer transition-all hover:shadow-md ${
              scoreFilter === 'warm'
                ? 'border-yellow-500 ring-2 ring-yellow-200'
                : 'border-yellow-200 hover:border-yellow-400'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Warm Leads 📊</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">{stats.warm}</p>
                <p className="text-xs text-yellow-600 mt-1 font-medium">Score 40-69 • Click to filter</p>
              </div>
              <div className="bg-yellow-100 rounded-full p-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div 
            onClick={() => setScoreFilter('cold')}
            className={`bg-white rounded-lg shadow-sm p-4 border-2 cursor-pointer transition-all hover:shadow-md ${
              scoreFilter === 'cold'
                ? 'border-red-500 ring-2 ring-red-200'
                : 'border-red-200 hover:border-red-400'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cold Leads 📉</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{stats.cold}</p>
                <p className="text-xs text-red-600 mt-1 font-medium">Score &lt;40 • Click to filter</p>
              </div>
              <div className="bg-red-100 rounded-full p-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search profiles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Niche Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Niche</label>
              <select
                value={nicheFilter}
                onChange={(e) => setNicheFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {niches.map(niche => (
                  <option key={niche} value={niche}>
                    {niche === 'all' ? 'All Niches' : niche}
                  </option>
                ))}
              </select>
            </div>

            {/* Score Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Score Range</label>
              <select
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Scores</option>
                <option value="hot">Hot (70+)</option>
                <option value="warm">Warm (40-69)</option>
                <option value="cold">Cold (&lt;40)</option>
              </select>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="score">EngageScore (High to Low)</option>
                <option value="engagement">Engagement Rate</option>
                <option value="followers">Followers</option>
              </select>
            </div>
          </div>

          {/* Active Filters Display */}
          {(searchTerm || nicheFilter !== 'all' || scoreFilter !== 'all') && (
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">Active filters:</span>
              {searchTerm && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                  Search: {searchTerm}
                  <button onClick={() => setSearchTerm('')} className="ml-2 hover:text-blue-900">×</button>
                </span>
              )}
              {nicheFilter !== 'all' && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                  Niche: {nicheFilter}
                  <button onClick={() => setNicheFilter('all')} className="ml-2 hover:text-blue-900">×</button>
                </span>
              )}
              {scoreFilter !== 'all' && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                  Score: {scoreFilter}
                  <button onClick={() => setScoreFilter('all')} className="ml-2 hover:text-blue-900">×</button>
                </span>
              )}
              <button
                onClick={() => {
                  setSearchTerm('');
                  setNicheFilter('all');
                  setScoreFilter('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Showing <span className="font-semibold text-gray-900">{filteredProfiles.length}</span> of <span className="font-semibold text-gray-900">{profiles.length}</span> profiles
          </p>
        </div>

        {/* Profile Cards */}
        {filteredProfiles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProfiles.map(profile => {
              const chartData = profile.posts.map(p => ({
                date: p.date.split('-').slice(1).join('/'),
                engagement: p.likes + p.comments
              }));

              const badgeClass = profile.category === 'hot' ? 'badge hot' :
                profile.category === 'cold' ? 'badge cold' : 'badge warm';
              
              const primaryRec = profile.recommendations?.[0];
              
              // Trend indicator
              const trendIcon = profile.trend?.trend === 'growing' ? '📈' :
                profile.trend?.trend === 'declining' ? '📉' : '➡️';
              const trendColor = profile.trend?.trend === 'growing' ? 'text-green-600' :
                profile.trend?.trend === 'declining' ? 'text-red-600' : 'text-gray-600';

              return (
                <div key={profile._id} className="card bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="card-header p-4 border-b border-gray-100">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900">{profile.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{profile.niche}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm text-gray-500">{profile.followers.toLocaleString()}</span>
                        <p className="text-xs text-gray-400">followers</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    {/* Score and Trend */}
                    <div className="flex items-center justify-between mb-3">
                      <div className={`${badgeClass} inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold`}>
                        Score: {profile.score}
                      </div>
                      <div className={`flex items-center text-xs font-medium ${trendColor}`}>
                        <span className="mr-1">{trendIcon}</span>
                        <span className="capitalize">{profile.trend?.trend || 'stable'}</span>
                      </div>
                    </div>

                    {/* Engagement Metrics */}
                    <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                      <div className="bg-gray-50 rounded p-2">
                        <p className="text-xs text-gray-500">Engagement</p>
                        <p className="text-sm font-bold text-gray-900">
                          {(profile.avgEngagement * 100).toFixed(2)}%
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded p-2">
                        <p className="text-xs text-gray-500">Posts</p>
                        <p className="text-sm font-bold text-gray-900">{profile.posts.length}</p>
                      </div>
                      <div className="bg-gray-50 rounded p-2">
                        <p className="text-xs text-gray-500">Consistency</p>
                        <p className="text-sm font-bold text-gray-900">
                          {((profile.trend?.consistency || 0) * 100).toFixed(0)}%
                        </p>
                      </div>
                    </div>

                    {/* Engagement Chart */}
                    <div className="chart mb-4">
                      <p className="text-xs text-gray-500 mb-2">Recent Engagement Trend</p>
                      <ResponsiveContainer width="100%" height={100}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" hide />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'white', 
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.5rem',
                              fontSize: '12px'
                            }}
                          />
                          <Line type="monotone" dataKey="engagement" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    {/* AI Recommendation */}
                    {primaryRec && (
                      <div className="recommendation bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-100">
                        <div className="flex items-start justify-between mb-2">
                          <strong className="text-sm font-semibold text-gray-900">🤖 AI Recommends:</strong>
                          <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">
                            {primaryRec.confidence}% match
                          </span>
                        </div>
                        <p className="text-sm text-blue-900 font-medium mt-1">{primaryRec.product}</p>
                        <p className="text-xs text-gray-700 mt-1 mb-2">{primaryRec.reason}</p>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => copyToClipboard(primaryRec.template)}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors"
                          >
                            📋 Copy Pitch
                          </button>
                          {profile.recommendations.length > 1 && (
                            <button 
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium px-3 border border-blue-300 rounded-lg"
                              title={`${profile.recommendations.length - 1} more recommendations`}
                            >
                              +{profile.recommendations.length - 1}
                            </button>
                          )}
                        </div>
                        <button
                          onClick={() => setSelectedProfile(profile)}
                          className="mt-2 w-full text-xs text-indigo-600 hover:text-indigo-700 font-medium py-1 border border-indigo-300 rounded-lg"
                        >
                          View Detailed Analysis →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-200">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No profiles found</h3>
            <p className="text-gray-600">Try adjusting your filters or search terms</p>
          </div>
        )}
      </div>

      {/* Detailed Profile Modal */}
      {selectedProfile && (
        <DetailedProfile 
          profile={selectedProfile} 
          onClose={() => setSelectedProfile(null)} 
        />
      )}
    </div>
  );
}

export default App;