import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { motion } from 'framer-motion';
import { UserPlus, ArrowLeft } from 'lucide-react';

export default function AddProfile() {
    const [name, setName] = useState('');
    const [pin, setPin] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (pin.length < 4) {
            setError('PIN must be at least 4 digits');
            setLoading(false);
            return;
        }

        try {
            await api.post('/profiles/add', {
                name,
                pin,
                avatar_url: avatarUrl || undefined,
            });
            navigate('/');
        } catch (err: any) {
            setError(err.message || 'Failed to create profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md"
            >
                <button
                    onClick={() => navigate('/')}
                    className="text-gray-400 hover:text-white mb-6 flex items-center gap-2 transition-colors"
                >
                    <ArrowLeft size={20} /> Cancel
                </button>

                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
                        <UserPlus className="text-white w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Create Profile</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-gray-400 mb-2 text-sm">Profile Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 border border-gray-600"
                            placeholder="e.g. Shishir"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-400 mb-2 text-sm">Profile PIN (4+ digits)</label>
                        <input
                            type="password"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 border border-gray-600"
                            placeholder="****"
                            maxLength={4}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-400 mb-2 text-sm">Avatar URL (Optional)</label>
                        <input
                            type="url"
                            value={avatarUrl}
                            onChange={(e) => setAvatarUrl(e.target.value)}
                            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 border border-gray-600"
                            placeholder="https://..."
                        />
                    </div>

                    {error && (
                        <p className="text-red-500 text-center text-sm">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full py-3 rounded-lg font-semibold transition-all ${loading
                            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20'
                            }`}
                    >
                        {loading ? 'Creating...' : 'Create Profile'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
}
