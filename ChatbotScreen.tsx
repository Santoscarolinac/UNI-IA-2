import React, { useState, useEffect, useRef } from 'react';
import { Chat } from '@google/genai';
import { ChatMessage } from '../types';
import { startChat } from '../services/geminiService';
import { UserIcon } from './Icons';

const ChatbotScreen: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRateLimited, setIsRateLimited] = useState(false);
    const chatSessionRef = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const rateLimitTimeoutRef = useRef<number | null>(null);

    // Initialize chat session and set up cleanup
    useEffect(() => {
        chatSessionRef.current = startChat();
        setMessages([
            {
                sender: 'bot',
                text: 'Olá! Eu sou o UNI, seu assistente virtual. Como posso ajudar você hoje?'
            }
        ]);
        
        // Cleanup timeout on unmount
        return () => {
            if (rateLimitTimeoutRef.current) {
                clearTimeout(rateLimitTimeoutRef.current);
            }
        };
    }, []);
    
    // Scroll to the bottom of the chat on new message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async () => {
        const trimmedMessage = currentMessage.trim();
        if (!trimmedMessage || isLoading || isRateLimited || !chatSessionRef.current) return;

        const userMessage: ChatMessage = { sender: 'user', text: trimmedMessage };
        setMessages(prev => [...prev, userMessage]);
        setCurrentMessage('');
        setIsLoading(true);

        try {
            const response = await chatSessionRef.current.sendMessage({ message: trimmedMessage });
            const botMessage: ChatMessage = { sender: 'bot', text: response.text.trim() };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Error sending message to chatbot:", error);
            const errorMessageStr = String(error);
            let botMessage: ChatMessage;

            if (errorMessageStr.includes('429') || errorMessageStr.includes('RESOURCE_EXHAUSTED')) {
                botMessage = { sender: 'bot', text: 'Você enviou muitas mensagens rapidamente. Por favor, aguarde 60 segundos antes de tentar novamente.' };
                setIsRateLimited(true);
                if (rateLimitTimeoutRef.current) clearTimeout(rateLimitTimeoutRef.current);
                rateLimitTimeoutRef.current = window.setTimeout(() => {
                    setIsRateLimited(false);
                }, 60000); // 60-second cooldown
            } else {
                botMessage = { sender: 'bot', text: 'Desculpe, não consegui processar sua mensagem. Tente novamente.' };
            }
            setMessages(prev => [...prev, botMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-800 p-4 text-white">
            <h2 className="text-2xl font-bold text-center mb-4 flex-shrink-0">Chat com UNI</h2>
            
            <div className="flex-grow overflow-y-auto space-y-4 pr-2">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                        {msg.sender === 'bot' && (
                            <div className="w-10 h-10 rounded-full bg-indigo-500 flex-shrink-0 flex items-center justify-center">
                                <UserIcon className="w-6 h-6 text-white"/>
                            </div>
                        )}
                        <div className={`max-w-xs md:max-w-md rounded-lg p-3 ${msg.sender === 'user' ? 'bg-indigo-600 rounded-br-none' : 'bg-gray-700 rounded-bl-none'}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-500 flex-shrink-0 flex items-center justify-center">
                           <UserIcon className="w-6 h-6 text-white"/>
                        </div>
                        <div className="max-w-xs md:max-w-md rounded-lg p-3 bg-gray-700 rounded-bl-none">
                            <div className="flex items-center space-x-1">
                                <span className="h-2 w-2 bg-indigo-300 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-indigo-300 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-indigo-300 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="mt-4 flex-shrink-0 border-t border-gray-700 pt-4">
                 {isRateLimited && (
                    <div className="text-center text-yellow-400 text-sm mb-2">
                        Chat pausado. Tente novamente em breve.
                    </div>
                )}
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={currentMessage}
                        onChange={(e) => setCurrentMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={isRateLimited ? "Aguarde..." : "Digite sua mensagem..."}
                        className="flex-grow bg-gray-700 border border-gray-600 rounded-full py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed"
                        disabled={isLoading || isRateLimited}
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={isLoading || !currentMessage.trim() || isRateLimited}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-full transition disabled:bg-indigo-500/50 disabled:cursor-not-allowed"
                        aria-label="Enviar mensagem"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatbotScreen;