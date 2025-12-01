import { useState, useRef } from 'react';
import { api } from '../services/api';
import { useProfile } from '../contexts/ProfileContext';

export interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export const useChat = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { authToken } = useProfile();
    const abortControllerRef = useRef<AbortController | null>(null);

    const sendMessage = async (content: string, providerId: string, modelId: string, chatId?: string | null, onChatIdReceived?: (id: string) => void) => {
        if (!content.trim() || !providerId || !modelId) return;

        const userMessage: Message = { role: 'user', content };
        setMessages((prev) => [...prev, userMessage]);
        setIsLoading(true);

        abortControllerRef.current = new AbortController();

        try {
            const response = await fetch('http://localhost:3000/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`,
                },
                body: JSON.stringify({
                    message: content,
                    provider_id: providerId,
                    model_id: modelId,
                    chat_id: chatId,
                }),
                signal: abortControllerRef.current.signal,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Failed to send message');
            }

            if (!response.body) return;

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let assistantMessage = '';
            let receivedChatId = chatId;

            // Add placeholder assistant message
            setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const dataStr = line.replace('data: ', '');
                        if (dataStr === '[DONE]') break;

                        try {
                            const data = JSON.parse(dataStr);

                            // Capture chat_id if we haven't yet
                            if (data.chat_id && !receivedChatId) {
                                receivedChatId = data.chat_id;
                                if (onChatIdReceived) {
                                    onChatIdReceived(data.chat_id);
                                }
                            }

                            if (data.content) {
                                assistantMessage += data.content;
                                setMessages((prev) => {
                                    const newMessages = [...prev];
                                    const lastMsg = newMessages[newMessages.length - 1];
                                    if (lastMsg.role === 'assistant') {
                                        lastMsg.content = assistantMessage;
                                    }
                                    return newMessages;
                                });
                            }
                        } catch (e) {
                            console.error('Error parsing chunk', e);
                        }
                    }
                }
            }
        } catch (error: any) {
            if (error.name !== 'AbortError') {
                console.error('Chat error:', error);
                const errorMessage = error.message || 'Failed to get response.';
                setMessages((prev) => {
                    // If the last message is an empty assistant message (placeholder), update it
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    if (lastMsg.role === 'assistant' && lastMsg.content === '') {
                        lastMsg.content = `Error: ${errorMessage}`;
                        return newMessages;
                    }
                    // Otherwise append a new error message
                    return [...prev, { role: 'assistant', content: `Error: ${errorMessage}` }];
                });
            }
        } finally {
            setIsLoading(false);
            abortControllerRef.current = null;
        }
    };

    const stopGeneration = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
            setIsLoading(false);
        }
    };

    return {
        messages,
        isLoading,
        sendMessage,
        stopGeneration,
        setMessages // Exposed to load history later
    };
};
