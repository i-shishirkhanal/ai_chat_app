import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useProfile } from '../contexts/ProfileContext';
import { motion } from 'framer-motion';
import { Lock, ArrowLeft } from 'lucide-react';

export default function PinUnlock() {
    const { profileId } = useParams<{ profileId: string }>();
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useProfile();
    const navigate = useNavigate();

    const handlePinSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await api.post('/login', {
                profile_id: profileId,
                pin,
            });

            login(data.token, data.profile, data.is_master);
            navigate('/chat');
        } catch (err: any) {
            setError(err.message || 'Invalid PIN');
            setPin('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-md"
            >
                <button
                    onClick={() => navigate('/')}
                    className="text-gray-400 hover:text-white mb-6 flex items-center gap-2 transition-colors"
                >
                    <ArrowLeft size={20} /> Back to Profiles
                </button>

                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                        <Lock className="text-white w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Profile Locked</h2>
                    <p className="text-gray-400 mt-2">Enter your PIN to access this profile</p>
                </div>

                <form onSubmit={handlePinSubmit} className="space-y-6">
                    <div>
                        <input
                            type="password"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            placeholder="Enter 4-digit PIN"
                            maxLength={4}
                            className="w-full bg-gray-700 text-white text-center text-3xl tracking-widest py-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600"
                            autoFocus
                        />
                    </div>

                    {error && (
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-red-500 text-center text-sm"
                        >
                            {error}
                        </motion.p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || pin.length < 4}
                        className={`w-full py-3 rounded-lg font-semibold transition-all ${loading || pin.length < 4
                            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20'
                            }`}
                    >
                        {loading ? 'Unlocking...' : 'Unlock Profile'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
}
