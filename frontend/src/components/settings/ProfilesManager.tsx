import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Trash2, User } from 'lucide-react';
import { useProfile } from '../../contexts/ProfileContext';

interface Profile {
    id: string;
    name: string;
    avatar_url?: string;
    created_at: string;
}

export default function ProfilesManager() {
    const { isMaster, currentProfile } = useProfile();
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadProfiles();
    }, []);

    const loadProfiles = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;
            const data = await api.get('/profiles/list', token);
            setProfiles(data);
        } catch (error) {
            console.error('Failed to load profiles', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this profile? This action cannot be undone.')) return;

        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            await fetch('http://localhost:3000/api/profiles/delete', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ id })
            });

            loadProfiles();
        } catch (error) {
            console.error('Failed to delete profile', error);
            alert('Failed to delete profile');
        }
    };

    if (!isMaster) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Manage Profiles</h2>
            </div>

            {isLoading ? (
                <div className="text-gray-400">Loading profiles...</div>
            ) : (
                <div className="grid gap-4">
                    {profiles.map(profile => (
                        <div key={profile.id} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-lg border border-gray-700">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center overflow-hidden">
                                    {profile.avatar_url ? (
                                        <img src={profile.avatar_url} alt={profile.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={20} className="text-gray-400" />
                                    )}
                                </div>
                                <div>
                                    <p className="font-medium text-white">{profile.name}</p>
                                    <p className="text-xs text-gray-500">Created: {new Date(profile.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>

                            {profile.id !== currentProfile?.id && (
                                <button
                                    onClick={() => handleDelete(profile.id)}
                                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                    title="Delete Profile"
                                >
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
