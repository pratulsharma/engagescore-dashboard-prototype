import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface Post {
  post_id: string;
  likes: number;
  comments: number;
  date: string;
  content_type?: string;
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
}

interface Trend {
  trend: 'growing' | 'declining' | 'stable';
  direction: number;
  consistency: number;
}

interface DetailedProfileProps {
  profile: {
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
  };
  onClose: () => void;
}

const DetailedProfile: React.FC<DetailedProfileProps> = ({ profile, onClose }) => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  // Sort posts by date
  const sortedPosts = [...profile.posts].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Chart data
  const engagementData = sortedPosts.map(p => ({
    date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    likes: p.likes,
    comments: p.comments,
    total: p.likes + p.comments,
    engagement_rate: ((p.likes + p.comments) / profile.followers * 100).toFixed(2)
  })).reverse();

  // Content type distribution
  const contentTypes = profile.posts.reduce((acc: any, post) => {
    const type = post.content_type || 'unknown';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const contentTypeData = Object.entries(contentTypes).map(([type, count]) => ({
    type,
    count
  }));

  const categoryColors = {
    hot: 'bg-green-100 text-green-800 border-green-300',
    warm: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    cold: 'bg-red-100 text-red-800 border-red-300'
  };

  const trendIcons = {
    growing: '📈',
    declining: '📉',
    stable: '➡️'
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-sm text-gray-600">{profile.niche}</span>
              <span className="text-sm text-gray-400">•</span>
              <span className="text-sm text-gray-600">{profile.platform || 'LinkedIn'}</span>
              <span className="text-sm text-gray-400">•</span>
              <span className="text-sm font-medium text-gray-700">
                {profile.followers.toLocaleString()} followers
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className={`rounded-lg border-2 p-4 ${categoryColors[profile.category]}`}>
              <p className="text-sm font-medium opacity-80">EngageScore</p>
              <p className="text-3xl font-bold mt-1">{profile.score}</p>
              <p className="text-xs mt-1 uppercase font-semibold">{profile.category} Lead</p>
            </div>
            
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
              <p className="text-sm font-medium text-blue-900">Engagement Rate</p>
              <p className="text-3xl font-bold text-blue-900 mt-1">
                {(profile.avgEngagement * 100).toFixed(2)}%
              </p>
              <p className="text-xs text-blue-700 mt-1">Average across all posts</p>
            </div>

            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
              <p className="text-sm font-medium text-purple-900">Trend</p>
              <p className="text-3xl font-bold text-purple-900 mt-1 flex items-center gap-2">
                <span>{trendIcons[profile.trend.trend]}</span>
                <span className="capitalize">{profile.trend.trend}</span>
              </p>
              <p className="text-xs text-purple-700 mt-1">
                Consistency: {(profile.trend.consistency * 100).toFixed(0)}%
              </p>
            </div>

            <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-900">Total Posts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{profile.posts.length}</p>
              <p className="text-xs text-gray-700 mt-1">
                Avg: {Math.round(profile.posts.reduce((sum, p) => sum + p.likes + p.comments, 0) / profile.posts.length)} interactions
              </p>
            </div>
          </div>

          {/* Engagement Timeline */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">📊 Engagement Timeline</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  stroke="#6b7280"
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '12px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="likes" 
                  stroke="#3b82f6" 
                  strokeWidth={2} 
                  name="Likes"
                  dot={{ r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="comments" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  name="Comments"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Content Type Distribution */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">📝 Content Types</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={contentTypeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Recent Posts */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">📌 Recent Posts</h3>
              <div className="space-y-3 max-h-[200px] overflow-y-auto">
                {sortedPosts.slice(0, 5).map((post, idx) => (
                  <div key={post.post_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(post.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{post.content_type || 'post'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        {post.likes + post.comments}
                      </p>
                      <p className="text-xs text-gray-500">
                        {post.likes} 👍 {post.comments} 💬
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">🤖 AI-Powered Product Recommendations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile.recommendations.map((rec, idx) => (
                <div key={rec.product_id} className="bg-white rounded-lg p-4 border border-indigo-200">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-bold text-gray-900 text-sm">{rec.product}</h4>
                    <span className="text-xs bg-indigo-600 text-white px-2 py-1 rounded-full font-semibold">
                      {rec.confidence}%
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-3">{rec.description}</p>
                  <p className="text-xs text-gray-700 mb-3 italic">"{rec.reason}"</p>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold text-indigo-600">${rec.price}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${categoryColors[rec.category as keyof typeof categoryColors] || 'bg-gray-100'}`}>
                      {rec.category}
                    </span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(rec.template)}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors"
                  >
                    📋 Copy Sales Pitch
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedProfile;
