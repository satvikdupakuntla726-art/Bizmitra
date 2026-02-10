
import React, { useState, useEffect, useRef } from 'react';
import { Message, Language } from '../types';
import { translations } from '../services/translations';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isTyping: boolean;
  language: Language;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isTyping, language }) => {
  const t = translations[language];
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (input.trim() && !isTyping) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleSuggestedClick = (q: string) => {
    setInput(q);
  };

  const suggestedQuestions = [t.suggestedQ1, t.suggestedQ2, t.suggestedQ3, t.suggestedQ4];

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden transition-colors duration-300">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-saffron via-white dark:via-slate-700 to-indiaGreen p-[2px]">
        <div className="bg-white dark:bg-slate-900 p-4 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-ashokaBlue flex items-center justify-center text-white shadow-md chakra-spin">
              <i className="fas fa-dharmachakra"></i>
            </div>
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-100">{t.appTitle} Mentor</h3>
              <p className="text-[10px] text-indiaGreen dark:text-green-400 font-bold uppercase tracking-widest">{t.strength} & {t.growth}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scroll bg-[#fafafa] dark:bg-slate-950">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${
                msg.role === 'user'
                  ? 'bg-saffron text-white rounded-tr-none'
                  : 'bg-indiaGreen text-white rounded-tl-none'
              }`}
            >
              <div className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {msg.content}
              </div>
              <div className={`text-[10px] mt-1 opacity-70 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
              <div className="w-1.5 h-1.5 bg-saffron rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-indiaGreen rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
      </div>

      {/* Input area with Suggested Questions */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 transition-colors duration-300">
        <div className="flex flex-wrap gap-2 mb-4">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggestedClick(q)}
              className="text-[11px] font-bold bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-3 py-1.5 rounded-full text-gray-600 dark:text-gray-300 hover:border-saffron hover:text-saffron transition-all"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            placeholder={t.chatPlaceholder}
            className="flex-1 bg-gray-50 dark:bg-slate-800 px-5 py-3 rounded-full border border-gray-200 dark:border-slate-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-blue-100 dark:focus:ring-ashokaBlue/20 focus:border-ashokaBlue dark:focus:border-saffron outline-none transition-all pr-12"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              input.trim() && !isTyping 
                ? 'bg-ashokaBlue dark:bg-saffron text-white shadow-lg' 
                : 'bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-gray-600'
            }`}
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
