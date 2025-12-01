import { useState } from 'react';
import { api } from '../../services/api';
import { X } from 'lucide-react';

interface AddProviderFormProps {
    onSuccess: () => void;
    onCancel: () => void;
    initialData?: {
        id: string;
        name: string;
        base_url: string;
        models: string[];
        type: string;
    };
}

export default function AddProviderForm({ onSuccess, onCancel, initialData }: AddProviderFormProps) {
    const [name, setName] = useState(initialData?.name || '');
    const [baseUrl, setBaseUrl] = useState(initialData?.base_url || 'https://openrouter.ai/api/v1');
    const [apiKey, setApiKey] = useState('');
    const [models, setModels] = useState(initialData?.models.join(', ') || '');
    const [type, setType] = useState(initialData?.type || 'chat');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const modelList = models.split(',').map(m => m.trim()).filter(m => m);

            const token = localStorage.getItem('authToken');
            if (!token) throw new Error('Not authenticated');

            const endpoint = initialData ? '/providers/update' : '/providers/add';
            const body: any = {
                name,
                base_url: baseUrl,
                models: modelList,
                type,
            };

            if (initialData) {
                body.id = initialData.id;
                if (apiKey) body.api_key = apiKey; // Only send if changed
            } else {
                body.api_key = apiKey;
            }

            await api.post(endpoint, body, token);

            onSuccess();
        } catch (err: any) {
            setError(err.message || 'Failed to save provider');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 relative">
            <button
                onClick={onCancel}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
                <X size={20} />
            </button>

            <h3 className="text-xl font-bold mb-4 text-white">Add New Provider</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-gray-400 text-sm mb-1">Provider Preset</label>
                    <select
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'openrouter') {
                                setName('OpenRouter');
                                setBaseUrl('https://openrouter.ai/api/v1');
                            } else if (val === 'gemini') {
                                setName('Gemini');
                                setBaseUrl('https://generativelanguage.googleapis.com/v1beta/openai/');
                            } else if (val === 'groq') {
                                setName('Groq');
                                setBaseUrl('https://api.groq.com/openai/v1');
                            } else if (val === 'openai') {
                                setName('OpenAI');
                                setBaseUrl('https://api.openai.com/v1');
                            }
                        }}
                        className="w-full bg-gray-700 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                    >
                        <option value="custom">Custom</option>
                        <option value="openrouter">OpenRouter</option>
                        <option value="gemini">Gemini</option>
                        <option value="groq">Groq</option>
                        <option value="openai">OpenAI</option>
                    </select>
                </div>

                <div>
                    <label className="block text-gray-400 text-sm mb-1">Provider Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. OpenRouter"
                        className="w-full bg-gray-700 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-400 text-sm mb-1">Base URL</label>
                    <input
                        type="text"
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        placeholder="https://api.openai.com/v1"
                        className="w-full bg-gray-700 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-400 text-sm mb-1">API Key</label>
                    <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-..."
                        className="w-full bg-gray-700 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-400 text-sm mb-1">Models (comma separated)</label>
                    <input
                        type="text"
                        value={models}
                        onChange={(e) => setModels(e.target.value)}
                        placeholder="gpt-4, claude-3-opus"
                        className="w-full bg-gray-700 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-400 text-sm mb-1">Type</label>
                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full bg-gray-700 text-white px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="chat">Chat</option>
                        <option value="image">Image Generation</option>
                    </select>
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="flex justify-end gap-2 mt-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Adding...' : 'Add Provider'}
                    </button>
                </div>
            </form>
        </div>
    );
}
