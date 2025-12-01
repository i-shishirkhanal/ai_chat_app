import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { Plus, User, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Avatar } from '../components/ui/Avatar';

interface Profile {
    id: string;
    name: string;
    avatar_url?: string;
}

export default function ProfileSelection() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadProfiles();
    }, []);

    const loadProfiles = async () => {
        try {
            const data = await api.get('/profiles/list');
            setProfiles(data);
        } catch (error) {
            console.error('Failed to load profiles', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileClick = (profileId: string) => {
        navigate(`/unlock/${profileId}`);
    };

    const handleAddProfile = () => {
        navigate('/add-profile');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-cosmic-900 flex items-center justify-center text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-neon-blue border-t-transparent rounded-full animate-spin" />
                    <p className="text-cosmic-300 animate-pulse">Loading profiles...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[url('/bg-stars.svg')] bg-cover relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cosmic-900/50 to-cosmic-900 pointer-events-none" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-neon-purple/20 blur-[120px] rounded-full pointer-events-none" />

            <div className="relative z-10 w-full max-w-5xl flex flex-col items-center">
                <motion.div
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-6">
                        <Sparkles className="w-4 h-4 text-neon-blue" />
                        <span className="text-sm font-medium text-cosmic-100">Welcome back</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
                        Who is <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple">watching?</span>
                    </h1>
                </motion.div>

                <div className="flex flex-wrap justify-center gap-8 md:gap-12">
                    {profiles.map((profile, index) => (
                        <motion.div
                            key={profile.id}
                            initial={{ opacity: 0, scale: 0.8, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            whileHover={{ scale: 1.05, y: -10 }}
                            className="group flex flex-col items-center cursor-pointer"
                            onClick={() => handleProfileClick(profile.id)}
                        >
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-neon-blue to-neon-purple rounded-full blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
                                <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full p-1 bg-gradient-to-br from-white/10 to-white/5 group-hover:from-neon-blue group-hover:to-neon-purple transition-all duration-300">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-cosmic-800 relative z-10">
                                        {profile.avatar_url ? (
                                            <img src={profile.avatar_url} alt={profile.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-cosmic-700">
                                                <User className="w-16 h-16 text-cosmic-400 group-hover:text-white transition-colors" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <span className="mt-6 text-cosmic-300 text-lg md:text-xl font-medium group-hover:text-white transition-colors">
                                {profile.name}
                            </span>
                        </motion.div>
                    ))}

                    {/* Add Profile Button */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ delay: profiles.length * 0.1, duration: 0.5 }}
                        whileHover={{ scale: 1.05, y: -10 }}
                        className="group flex flex-col items-center cursor-pointer"
                        onClick={handleAddProfile}
                    >
                        <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full p-1 bg-gradient-to-br from-white/10 to-white/5 group-hover:from-neon-blue group-hover:to-neon-purple transition-all duration-300">
                            <div className="w-full h-full rounded-full flex items-center justify-center bg-cosmic-800/50 backdrop-blur-sm border-2 border-dashed border-white/20 group-hover:border-transparent transition-all">
                                <Plus className="w-12 h-12 text-cosmic-400 group-hover:text-white transition-colors" />
                            </div>
                        </div>
                        <span className="mt-6 text-cosmic-300 text-lg md:text-xl font-medium group-hover:text-white transition-colors">
                            Add Profile
                        </span>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
