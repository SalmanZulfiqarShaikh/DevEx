import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, AlertCircle, X, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function DevExChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hey! I'm the DevEx AI assistant 👋 Ask me anything about the platform, listings, our team, or how to buy/sell on DevEx!"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [rateLimitError, setRateLimitError] = useState('');
  const [messageCount, setMessageCount] = useState(0);
  const messagesEndRef = useRef(null);

  const MAX_MESSAGES = 10;
  const RESET_TIME = 60 * 60 * 1000;

  useEffect(() => {
    const stored = localStorage.getItem('devex_chatbot_rate_limit');
    if (stored) {
      const { count, timestamp } = JSON.parse(stored);
      if (Date.now() - timestamp > RESET_TIME) {
        setMessageCount(0);
        localStorage.setItem('devex_chatbot_rate_limit', JSON.stringify({ count: 0, timestamp: Date.now() }));
      } else {
        setMessageCount(count);
      }
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

    const renderMessageWithLinks = (content) => {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    const parts = content.split(urlPattern);
    return parts.map((part, index) => {
      if (urlPattern.test(part)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] hover:opacity-70 underline break-all"
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const checkRateLimit = () => {
    if (messageCount >= MAX_MESSAGES) {
      setRateLimitError(`Rate limit reached! You can send ${MAX_MESSAGES} messages per hour. Please try again later.`);
      return false;
    }
    return true;
  };

  const updateRateLimit = () => {
    const newCount = messageCount + 1;
    setMessageCount(newCount);
    localStorage.setItem('devex_chatbot_rate_limit', JSON.stringify({
      count: newCount,
      timestamp: Date.now()
    }));
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    if (!checkRateLimit()) return;

    setRateLimitError('');
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const apiUrl = (import.meta.env.VITE_API_URL || 'https://devex-backend-pk.fly.dev').replace(/\/$/, '');
      const response = await fetch(`${apiUrl}/api/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMessage }]
        })
      });

      const data = await response.json();
      if (response.status === 429) {
        setRateLimitError(data.message || `Rate limit reached! You can send ${MAX_MESSAGES} messages per hour. Please try again later.`);
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Chatbot request failed');
      const aiResponse = data.message || 'Sorry, I could not generate a response.';
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
      updateRateLimit();

    } catch (error) {
      console.error('Chat error:', error.message);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, something went wrong on my end. Try again or reach out to the team on GitHub!'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-[var(--accent)] text-[var(--bg)] p-3.5 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 border border-[var(--border)]"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        {isOpen ? <X size={20} /> : <MessageCircle size={20} />}
      </motion.button>

      {/* Chatbot Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-20 right-6 z-[60] w-[360px] h-[520px] rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-[var(--border)]"
            style={{
              maxWidth: 'calc(100vw - 48px)',
              background: 'var(--bg)',
            }}
          >
            {/* Header */}
            <div className="p-4 flex items-center gap-3 border-b border-[var(--border)] glass-effect">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent)] flex items-center justify-center">
                <Bot size={18} className="text-[var(--bg)]" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm tracking-tight text-[var(--text-h)]">DevEx AI</h3>
                <p className="text-[10px] text-[var(--text)] font-medium">
                  {messageCount}/{MAX_MESSAGES} messages · resets hourly
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-[var(--accent-bg)] p-1.5 rounded-lg transition-colors text-[var(--text)] hover:text-[var(--text-h)]"
              >
                <X size={16} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ background: 'var(--bg)' }}>
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-lg bg-[var(--accent-bg)] border border-[var(--border)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bot size={13} className="text-[var(--accent)]" />
                    </div>
                  )}

                  <div
                    className={`max-w-[78%] px-4 py-3 text-[13px] leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[var(--accent)] text-[var(--bg)] rounded-2xl rounded-br-sm font-medium'
                        : 'bg-[var(--accent-bg)] text-[var(--text)] rounded-2xl rounded-bl-sm border border-[var(--border)]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {renderMessageWithLinks(msg.content)}
                    </p>
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-7 h-7 rounded-lg bg-[var(--accent)] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User size={13} className="text-[var(--bg)]" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex gap-2.5 justify-start">
                  <div className="w-7 h-7 rounded-lg bg-[var(--accent-bg)] border border-[var(--border)] flex items-center justify-center">
                    <Bot size={13} className="text-[var(--accent)]" />
                  </div>
                  <div className="bg-[var(--accent-bg)] px-4 py-3 rounded-2xl rounded-bl-sm border border-[var(--border)]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--text)] animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--text)] animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--text)] animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Rate Limit Error */}
            {rateLimitError && (
              <div className="bg-red-950/40 border-t border-red-800/30 px-4 py-2.5 flex items-center gap-2 text-red-400">
                <AlertCircle size={14} />
                <p className="text-xs font-medium">{rateLimitError}</p>
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-[var(--border)]" style={{ background: 'var(--bg)' }}>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Ask about DevEx..."
                  className="flex-1 px-4 py-2.5 text-[13px] border border-[var(--border)] bg-[var(--accent-bg)] text-[var(--text-h)] rounded-xl focus:outline-none focus:ring-1 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)]/20 placeholder:text-[var(--text)]/50 transition-all"
                  disabled={loading || messageCount >= MAX_MESSAGES}
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim() || messageCount >= MAX_MESSAGES}
                  className="bg-[var(--accent)] text-[var(--bg)] p-2.5 rounded-xl hover:opacity-90 transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                >
                  <Send size={15} />
                </button>
              </div>
              <p className="text-[10px] text-[var(--text)] mt-2 text-center font-medium opacity-50">
                DevEx AI · For the students, by the students 🎓
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default DevExChatbot;
