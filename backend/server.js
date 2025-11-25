const express = require('express');
const cors = require('cors');
const mockProfiles = require('./data/mockProfiles');

const app = express();
app.use(cors());
app.use(express.json());

const calculateEngageScore = (profile) => {
    const recentPosts = profile.posts.slice(0, 5);
    const avgLikesRatio = recentPosts.reduce((sum, p) => sum + (p.likes / profile.followers), 0) / recentPosts.length;
    const avgCommentsRatio = recentPosts.reduce((sum, p) => sum + (p.comments / profile.followers), 0) / recentPosts.length;
    const commentToLikeRatio = recentPosts.reduce((sum, p) => sum + (p.comments / Math.max(p.likes, 1)), 0) / recentPosts.length;
    const growthRate = ((recentPosts[0].likes + recentPosts[0].comments) - (recentPosts[4].likes + recentPosts[4].comments)) / (recentPosts[4].likes + recentPosts[4].comments + 1);
    const viralityBoost = recentPosts.filter(p => (p.likes + p.comments) > (profile.followers * 0.05)).length * 0.2 + 1;

    return Math.round(
        Math.log10(profile.followers + 1) *
        (0.4 * avgLikesRatio + 0.4 * avgCommentsRatio + 0.2 * commentToLikeRatio + 0.1 * growthRate) *
        viralityBoost * 100
    );
};

const getRecommendation = (score, avgEngagement) => {
    const isHot = score > 70 && avgEngagement > 0.05;
    const isCold = score < 30;
    if (isHot) return { product: "Reach Booster Ads", reason: "High engagement – enhance with targeted ads (Confidence: 92%)", template: "Your posts are killing it with 5x avg comments! Want to 10x reach with our ad toolkit?" };
    if (isCold) return { product: "Engagement Kickstart Kit", reason: "Low activity – start conversations with content prompts (Confidence: 88%)", template: "Noticed your audience is quiet lately – our kit has 20+ templates to spark comments fast!" };
    return { product: "Growth Analytics Pro", reason: "Medium potential – track trends to optimize (Confidence: 85%)", template: "Your EngageScore is solid – let's dive deeper with analytics to hit 90+." };
};

app.get('/api/profiles', (req, res) => {
    const profiles = mockProfiles.map(profile => {
        const score = calculateEngageScore(profile);
        const avgEngagement = profile.posts.reduce((sum, p) => sum + (p.likes + p.comments), 0) / (profile.posts.length * profile.followers);
        const rec = getRecommendation(score, avgEngagement);
        return { ...profile, score, avgEngagement, recommendation: rec };
    });
    res.json({ profiles: profiles.sort((a, b) => b.score - a.score) });
});

app.listen(3001, () => console.log('Backend running on http://localhost:3001'));