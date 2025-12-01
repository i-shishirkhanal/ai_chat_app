import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, StopCircle } from 'lucide-react';

interface ChatInputProps {
    onSend: (message: string) => void;
    isLoading: boolean;
    onStop: () => void;
}

export default function ChatInput({ onSend, isLoading, onStop }: ChatInputProps) {
    const [input, setInput] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim()) return;
        onSend(input);
        setInput('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [input]);

    return (
        <div className="w-full max-w-4xl mx-auto p-4">
            <div className="relative bg-gray-800 rounded-xl border border-gray-700 shadow-lg flex items-end p-2">
                <button className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-700">
                    <Paperclip size={20} />
                </button>

                <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message..."
                    className="flex-1 bg-transparent text-white placeholder-gray-500 p-2 mx-2 resize-none focus:outline-none max-h-48 overflow-y-auto"
                    rows={1}
                />

                {isLoading ? (
                    <button
                        onClick={onStop}
                        className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        <StopCircle size={20} />
                    </button>
                ) : (
                    <button
                        onClick={() => handleSubmit()}
                        disabled={!input.trim()}
                        className={`p-2 rounded-lg transition-colors ${input.trim()
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        <Send size={20} />
                    </button>
                )}
            </div>
            <div className="text-center mt-2 text-xs text-gray-500">
                AI can make mistakes. Check important info.
            </div>
        </div>
    );
}
