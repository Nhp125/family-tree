import React, { useState, useEffect, useRef } from 'react';
import { askChatbot, getQuickQuestions } from '../../services/chatbotService';
import { FaRobot, FaPaperPlane, FaTimes } from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';
import { useLocation } from 'react-router-dom';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            id: 1,
            text: "👋 Xin chào! Tôi là trợ lý ảo của Cây Gia Phả. Tôi có thể giúp gì cho bạn?",
            isBot: true,
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [quickQuestions, setQuickQuestions] = useState([]);
    
    const [position, setPosition] = useState({ x: window.innerWidth - 80, y: window.innerHeight - 80 });
    const [isDragging, setIsDragging] = useState(false);
    const [hasMoved, setHasMoved] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const dragRef = useRef(null);

    const messagesEndRef = useRef(null);
    const location = useLocation();

    // Load quick questions on mount
    useEffect(() => {
        const fetchQuickQuestions = async () => {
            const questions = await getQuickQuestions();
            setQuickQuestions(questions);
        };
        fetchQuickQuestions();
    }, []);

    // Auto-scroll to bottom
    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Handle Dragging Logic
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isDragging) {
                // Calculate distance moved
                const moveX = Math.abs(e.clientX - dragOffset.x - position.x);
                const moveY = Math.abs(e.clientY - dragOffset.y - position.y);
                
                // Only treat as drag if moved more than 5px
                if (moveX > 5 || moveY > 5) {
                    setHasMoved(true);
                }

                setPosition({
                    x: e.clientX - dragOffset.x,
                    y: e.clientY - dragOffset.y,
                });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            // Reset hasMoved is handled in click handler or next mouse down
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, dragOffset, position]);

    const handleMouseDown = (e) => {
        if (isOpen) return;
        setIsDragging(true);
        setHasMoved(false); // Reset move tracking
        const rect = dragRef.current.getBoundingClientRect();
        setDragOffset({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

    const handleClick = () => {
        if (!hasMoved) {
            setIsOpen(true);
        }
    };

    const handleSend = async (text = input) => {
        if (!text.trim()) return;

        // Add user message
        const userMessage = {
            id: Date.now(),
            text: text,
            isBot: false,
        };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Call API
            const response = await askChatbot(text);

            // Add bot message
            const botMessage = {
                id: Date.now() + 1,
                text: response.answer,
                isBot: true,
            };
            setMessages((prev) => [...prev, botMessage]);
        } catch (error) {
            const errorMessage = {
                id: Date.now() + 1,
                text: "Xin lỗi, tôi đang gặp sự cố kết nối. Vui lòng thử lại sau! 😓",
                isBot: true,
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };

    return (
        <div className="z-[9999] font-sans">
            {/* Draggable Toggle Button */}
            {!isOpen && (
                <div
                    ref={dragRef}
                    onMouseDown={handleMouseDown}
                    style={{ left: position.x, top: position.y }}
                    className="fixed cursor-grab active:cursor-grabbing z-[9999]"
                >
                    <button
                        onClick={handleClick}
                        className="w-14 h-14 rounded-full bg-slate-900 border border-teal-500/50 
                                 shadow-[0_0_15px_rgba(45,212,191,0.3)] hover:shadow-[0_0_25px_rgba(45,212,191,0.5)]
                                 flex items-center justify-center transition-all duration-300 group"
                        title="Trợ lý Vũ Trụ (Kéo để di chuyển)"
                    >
                        <div className="absolute inset-0 rounded-full bg-teal-500/10 group-hover:animate-ping"></div>
                        <FaRobot className="text-2xl text-teal-400 group-hover:scale-110 transition-transform" />
                    </button>
                </div>
            )}

            {/* Chat Window - Fixed position relative to screen or button? Let's keep it fixed bottom-right for usability, or center? 
               Usually better fixed properties. Let's reset to fixed position when opened. */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 w-[380px] h-[500px] z-[9999]
                              bg-[#0f1021]/95 backdrop-blur-xl border border-teal-500/20 rounded-2xl 
                              shadow-[0_0_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                    
                    {/* Header */}
                    <div className="bg-gradient-to-r from-slate-900 via-[#1a1b3b] to-slate-900 p-4 flex items-center justify-between border-b border-teal-500/20">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center border border-teal-500/30">
                                <FaRobot className="text-teal-400" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-sm">Trợ lý Vũ Trụ</h3>
                                <div className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                                    <span className="text-xs text-teal-200/70">Online</span>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={() => setIsOpen(false)}
                            className="text-white/50 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 scrollbar-thin scrollbar-thumb-teal-900/50 scrollbar-track-transparent">
                        {messages.map((msg) => (
                            <div 
                                key={msg.id} 
                                className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line shadow-sm
                                          ${msg.isBot 
                                            ? 'self-start bg-[#1e1f35] text-gray-200 rounded-tl-none border border-white/5' 
                                            : 'self-end bg-gradient-to-br from-teal-600 to-cyan-700 text-white rounded-tr-none border border-teal-400/20 shadow-[0_4px_15px_rgba(13,148,136,0.2)]'
                                          }`}
                            >
                                {msg.isBot ? (
                                    <div className="markdown-content prose prose-invert prose-sm max-w-none prose-p:my-1 prose-headings:text-teal-300 prose-a:text-teal-400">
                                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                                    </div>
                                ) : (
                                    msg.text
                                )}
                            </div>
                        ))}
                        
                        {isLoading && (
                            <div className="self-start bg-[#1e1f35] p-4 rounded-2xl rounded-tl-none border border-white/5">
                                <div className="flex gap-1.5">
                                    <div className="w-2 h-2 bg-teal-500/50 rounded-full animate-bounce [animation-delay:-0.32s]"></div>
                                    <div className="w-2 h-2 bg-teal-500/50 rounded-full animate-bounce [animation-delay:-0.16s]"></div>
                                    <div className="w-2 h-2 bg-teal-500/50 rounded-full animate-bounce"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick Questions */}
                    {quickQuestions.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto px-4 pb-3 scrollbar-none mask-fade-right">
                            {quickQuestions.map((q, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSend(q)}
                                    className="whitespace-nowrap bg-[#1e1f35] border border-teal-500/20 text-teal-200/80 
                                             hover:bg-teal-500/10 hover:text-white hover:border-teal-500/50 
                                             px-3 py-1.5 rounded-full text-xs transition-all duration-200 backdrop-blur-sm"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input Area */}
                    <div className="p-4 bg-slate-950/30 border-t border-white/5 flex gap-2 backdrop-blur-md">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Nhập câu hỏi..."
                            disabled={isLoading}
                            className="flex-1 bg-slate-900/50 border border-teal-500/20 rounded-xl px-4 py-2.5 
                                     text-sm text-white placeholder-gray-500 focus:outline-none focus:bg-slate-900/80 
                                     focus:border-teal-500/50 transition-all shadow-inner"
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={isLoading || !input.trim()}
                            className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 
                                     flex items-center justify-center text-white shadow-lg shadow-teal-500/20
                                     disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 active:scale-95 transition-all"
                        >
                            <FaPaperPlane className="text-sm" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chatbot;
