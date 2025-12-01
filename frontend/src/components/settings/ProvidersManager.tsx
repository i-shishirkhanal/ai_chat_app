import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Trash2, Plus, Server, Edit } from 'lucide-react';
import AddProviderForm from './AddProviderForm';

interface Provider {
    id: string;
    name: string;
    base_url: string;
    models: string[];
    type: string;
}

export default function ProvidersManager() {
    const [providers, setProviders] = useState<Provider[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingProvider, setEditingProvider] = useState<Provider | null>(null);

    useEffect(() => {
        loadProviders();
    }, []);

    const loadProviders = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            const data = await api.get('/providers/list', token);
            setProviders(data);
        } catch (error) {
            console.error('Failed to load providers', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this provider?')) return;
        try {
            const token = localStorage.getItem('authToken');

            await fetch('http://localhost:3000/api/providers/delete', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ id })
            });

            loadProviders();
        } catch (error) {
            console.error('Failed to delete provider', error);
            alert('Failed to delete provider');
        }
    };

    if (loading) return <div className="text-gray-400">Loading providers...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white flex items-center gap-2">
                    <Server size={20} /> AI Providers
                </h3>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors text-sm"
                >
                    <Plus size={16} /> Add Provider
                </button>
            </div>

            {(showAddForm || editingProvider) && (
                <div className="mb-6">
                    <AddProviderForm
                        initialData={editingProvider || undefined}
                        onSuccess={() => {
                            setShowAddForm(false);
                            setEditingProvider(null);
                            loadProviders();
                        }}
                        onCancel={() => {
                            setShowAddForm(false);
                            setEditingProvider(null);
                        }}
                    />
                </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
                {providers.map((provider) => (
                    <div key={provider.id} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-white">{provider.name}</h4>
                                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded uppercase">{provider.type}</span>
                            </div>
                            <p className="text-xs text-gray-500 mb-2 truncate">{provider.base_url}</p>
                            <div className="flex flex-wrap gap-1 mb-4">
                                {provider.models.map((model) => (
                                    <span key={model} className="text-xs bg-gray-900 text-gray-400 px-2 py-1 rounded">
                                        {model}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setEditingProvider(provider)}
                                className="text-blue-400 hover:text-blue-300 p-2 hover:bg-gray-700 rounded transition-colors"
                                title="Edit Provider"
                            >
                                <Edit size={18} />
                            </button>
                            <button
                                onClick={() => handleDelete(provider.id)}
                                className="text-red-400 hover:text-red-300 p-2 hover:bg-gray-700 rounded transition-colors"
                                title="Delete Provider"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}

                {providers.length === 0 && !showAddForm && !editingProvider && (
                    <div className="col-span-2 text-center py-8 text-gray-500 bg-gray-800/50 rounded-lg border border-gray-700 border-dashed">
                        No providers added yet. Click "Add Provider" to get started.
                    </div>
                )}
            </div>
        </div>
    );
}
