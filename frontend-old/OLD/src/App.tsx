import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ProfileCard from './components/ProfileCard';

interface Profile {
    id: number;
    name: string;
    niche: string;
    followers: number;
    score: number;
    avgEngagement: number;
    posts: { likes: number; comments: number; date: string; }[];
    recommendation: { product: string; reason: string; template: string; };
}

function App() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/profiles`)
            .then(res => res.json())
            .then(data => {
                setProfiles(data.profiles);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="p-8 text-center">Loading EngageScore Dashboard...</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-blue-600 text-white p-4">
                <h1 className="text-2xl font-bold">EngageScore Dashboard</h1>
                <p className="text-blue-100">AI-Powered Ideal Customer Profiling for Sales Teams</p>
            </header>
            <main className="p-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {profiles.map(profile => (
                        <ProfileCard key={profile.id} profile={profile} />
                    ))}
                </div>
            </main>
        </div>
    );
}

export default App;