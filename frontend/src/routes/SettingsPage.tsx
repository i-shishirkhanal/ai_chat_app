import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProvidersManager from '../components/settings/ProvidersManager';
import ProfilesManager from '../components/settings/ProfilesManager';

export default function SettingsPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-4xl mx-auto">
                <button
                    onClick={() => navigate('/chat')}
                    className="text-gray-400 hover:text-white mb-8 flex items-center gap-2 transition-colors"
                >
                    <ArrowLeft size={20} /> Back to Chat
                </button>

                <h1 className="text-3xl font-bold mb-8">Settings</h1>

                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 space-y-8">
                    <ProvidersManager />
                    <div className="border-t border-gray-700 pt-8">
                        <ProfilesManager />
                    </div>
                </div>
            </div>
        </div>
    );
}
