import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from '../contexts/ProfileContext';
import { useChat } from '../hooks/useChat';
import { api } from '../services/api';
import { Menu, Settings, LogOut, Send, Bot, User, Sparkles, Plus, MessageSquare, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { motion, AnimatePresence } from 'framer-motion';

interface Provider {
    id: string;
    name: string;
    models: string[];
}

export default function ChatPage() {
    const { currentProfile, logout } = useProfile();
    const navigate = useNavigate();
    const { messages, isLoading, sendMessage, stopGeneration, setMessages } = useChat();

    const [providers, setProviders] = useState<Provider[]>([]);
    const [selectedProviderId, setSelectedProviderId] = useState<string>('');
    const [selectedModelId, setSelectedModelId] = useState<string>('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [input, setInput] = useState('');
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [chats, setChats] = useState<any[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string | null>(null);

    useEffect(() => {
        loadProviders();
        loadChats();
    }, []);

    const loadProviders = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;
            const data = await api.get('/providers/list', token);
            setProviders(data);
            if (data.length > 0) {
                setSelectedProviderId(data[0].id);
                setSelectedModelId(data[0].models[0] || 'default');
            }
        } catch (error) {
            console.error('Failed to load providers', error);
        }
    };

    const loadChats = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;
            const data = await api.get('/chats/list', token);
            setChats(data);
        } catch (error) {
            console.error('Failed to load chats', error);
        }
    };

    const loadChatHistory = async (chatId: string) => {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            setIsLoadingHistory(true);
            const messages = await api.get(`/chats/history?chatId=${chatId}`, token);
            setMessages(messages);
            setCurrentChatId(chatId);
        } catch (error) {
            console.error('Failed to load chat history', error);
        } finally {
            setIsLoadingHistory(false);
            setIsSidebarOpen(false);
        }
    };

    const startNewChat = () => {
        setMessages([]);
        setCurrentChatId(null);
        setIsSidebarOpen(false);
    };

    const deleteChat = async (e: React.MouseEvent, chatId: string) => {
        e.stopPropagation();
        // if (!confirm('Are you sure you want to delete this chat?')) return;

        try {
            const token = localStorage.getItem('authToken');
            if (!token) return;

            const response = await fetch(`http://localhost:3000/api/chats/delete?id=${chatId}`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const data = await response.json();
                alert(`Failed to delete chat: ${data.error}`);
                return;
            }

            if (currentChatId === chatId) {
                startNewChat();
            }
            loadChats();
        } catch (error) {
            console.error('Failed to delete chat', error);
            alert('An error occurred while deleting the chat.');
        }
    };

    const handleSend = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;

        if (!selectedProviderId) {
            alert('Please select a provider first. Go to Settings to add one.');
            return;
        }
        sendMessage(input, selectedProviderId, selectedModelId, currentChatId, (newChatId) => {
            setCurrentChatId(newChatId);
            loadChats();
        });
        setInput('');
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const currentProvider = providers.find(p => p.id === selectedProviderId);

    return (
        <div className="flex h-screen overflow-hidden bg-[url('/bg-stars.svg')] bg-cover">
            {/* Sidebar */}
            <AnimatePresence>
                {(isSidebarOpen || window.innerWidth >= 768) && (
                    <motion.div
                        initial={{ x: -300, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -300, opacity: 0 }}
                        className={`fixed inset-y-0 left-0 z-50 w-72 glass-panel border-r border-white/10 flex flex-col md:relative`}
                    >
                        <div className="p-6 border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-neon-blue/20 rounded-lg">
                                    <Sparkles className="w-5 h-5 text-neon-blue" />
                                </div>
                                <h2 className="font-bold text-xl tracking-tight">AI Chat</h2>
                            </div>
                            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-cosmic-300 hover:text-white">
                                <Menu size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            <button
                                onClick={startNewChat}
                                className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors flex items-center gap-3 mb-4 border border-white/10"
                            >
                                <div className="w-8 h-8 bg-neon-blue/20 rounded-lg flex items-center justify-center">
                                    <Plus size={16} className="text-neon-blue" />
                                </div>
                                <span className="text-sm font-medium text-white">New Chat</span>
                            </button>

                            <div className="space-y-1">
                                {chats.map(chat => (
                                    <div
                                        key={chat.id}
                                        className={`group w-full p-3 rounded-xl transition-colors flex items-center gap-3 cursor-pointer ${currentChatId === chat.id ? 'bg-white/10' : 'hover:bg-white/5'
                                            }`}
                                        onClick={() => loadChatHistory(chat.id)}
                                    >
                                        <MessageSquare size={16} className="text-cosmic-400 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm text-gray-200 truncate">{chat.title}</p>
                                            <p className="text-xs text-gray-500 truncate">{new Date(chat.updated_at).toLocaleDateString()}</p>
                                        </div>
                                        <button
                                            onClick={(e) => deleteChat(e, chat.id)}
                                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded text-gray-400 hover:text-red-400 transition-all"
                                            title="Delete Chat"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-4 border-t border-white/10 bg-black/20">
                            <div className="flex items-center gap-3 mb-4 p-2 rounded-xl bg-white/5">
                                <Avatar src={currentProfile?.avatar_url} name={currentProfile?.name || 'User'} size="sm" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate text-sm">{currentProfile?.name}</p>
                                    <p className="text-xs text-cosmic-400">Online</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <Button variant="ghost" size="sm" onClick={() => navigate('/settings')} icon={<Settings size={16} />}>
                                    Settings
                                </Button>
                                <Button variant="danger" size="sm" onClick={handleLogout} icon={<LogOut size={16} />}>
                                    Logout
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col h-full relative">
                {/* Header */}
                <header className="h-16 glass-panel border-b border-white/10 flex items-center justify-between px-6 z-10">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(true)} className="md:hidden text-cosmic-300">
                            <Menu size={24} />
                        </button>

                        <div className="flex gap-3">
                            <div className="relative">
                                <select
                                    value={selectedProviderId}
                                    onChange={(e) => setSelectedProviderId(e.target.value)}
                                    className="appearance-none bg-cosmic-800/50 border border-white/10 rounded-lg pl-3 pr-8 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-neon-blue/50"
                                >
                                    {providers.length === 0 && <option value="">No Providers</option>}
                                    {providers.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>

                            {currentProvider && (
                                <div className="relative">
                                    <select
                                        value={selectedModelId}
                                        onChange={(e) => setSelectedModelId(e.target.value)}
                                        className="appearance-none bg-cosmic-800/50 border border-white/10 rounded-lg pl-3 pr-8 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-neon-purple/50"
                                    >
                                        {currentProvider.models.map(m => (
                                            <option key={m} value={m}>{m}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Chat Window */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
                    {messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                            <div className="w-24 h-24 bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 rounded-full flex items-center justify-center mb-6 animate-pulse-slow">
                                <Sparkles className="w-12 h-12 text-white" />
                            </div>
                            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
                                How can I help you?
                            </h1>
                            <p className="text-cosmic-300 max-w-md">
                                Select a provider and model above to start chatting.
                            </p>
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                            >
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-neon-purple' : 'bg-neon-blue'
                                    }`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user'
                                    ? 'bg-neon-purple/20 border border-neon-purple/20 rounded-tr-none'
                                    : 'bg-cosmic-800/80 border border-white/5 rounded-tl-none'
                                    }`}>
                                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                </div>
                            </motion.div>
                        ))
                    )}
                    {isLoading && (
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-neon-blue flex items-center justify-center flex-shrink-0">
                                <Bot size={16} />
                            </div>
                            <div className="bg-cosmic-800/80 border border-white/5 p-4 rounded-2xl rounded-tl-none flex gap-1">
                                <div className="w-2 h-2 bg-cosmic-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                                <div className="w-2 h-2 bg-cosmic-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                <div className="w-2 h-2 bg-cosmic-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                            </div>
                        </div>
                    )}
                </div>

                {/* Input Area */}
                <div className="p-4 md:p-6 glass-panel border-t border-white/10">
                    <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type a message..."
                            className="w-full bg-cosmic-900/50 border border-white/10 rounded-2xl pl-6 pr-32 py-4 focus:outline-none focus:ring-2 focus:ring-neon-blue/50 focus:border-transparent transition-all placeholder-cosmic-500"
                            disabled={isLoading}
                        />
                        <div className="absolute right-2 top-2 bottom-2 flex items-center gap-2">
                            {isLoading ? (
                                <Button
                                    type="button"
                                    variant="danger"
                                    size="sm"
                                    onClick={stopGeneration}
                                    className="h-full rounded-xl px-4"
                                >
                                    Stop
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    variant="primary"
                                    size="sm"
                                    disabled={!input.trim() || !selectedProviderId}
                                    className="h-full rounded-xl px-4 aspect-square"
                                >
                                    <Send size={18} />
                                </Button>
                            )}
                        </div>
                    </form>
                    <p className="text-center text-xs text-cosmic-500 mt-3">
                        AI can make mistakes. Please verify important information.
                    </p>
                </div>
            </div>
        </div>
    );
}
