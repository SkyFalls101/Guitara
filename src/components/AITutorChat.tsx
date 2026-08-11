import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProgress } from '../types';
import { Bot, Send, Sparkles, User, Minimize2, RefreshCw, X } from 'lucide-react';

interface AITutorChatProps {
  userProgress: UserProgress;
  defaultPrompt?: string;
}

export const AITutorChat: React.FC<AITutorChatProps> = ({ userProgress, defaultPrompt }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hi! I'm Guitara, your AI Guitar Tutor. I'm here to help you with finger placement, fixing string buzz, classical guitar tips, custom practice plans, or suggesting songs to learn when you're ready!\n\nHow can I help you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: [
        'How to prevent string buzz on C chord?',
        'Suggest 15-min practice routine for G to D',
        'Songs I can play with Em, G, C, D?',
        'How to curve fingers on wide classical neck?',
      ],
    },
  ]);

  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (defaultPrompt) {
      setIsOpen(true);
      handleSend(defaultPrompt);
    }
  }, [defaultPrompt]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          userContext: {
            skillLevel: userProgress.skillLevel,
            readinessScore: userProgress.readinessScore,
            masteredChords: userProgress.masteredChords,
            totalMinutesPracticed: userProgress.totalMinutesPracticed,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Tutor service offline');
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: data.suggestions || [],
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: unknown) {
      console.error('Chat error:', err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Sorry, I ran into an issue connecting to the AI tutor backend. Make sure your GEMINI_API_KEY is configured in Settings > Secrets.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        id="ai-tutor-chat-btn"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-4 md:bottom-8 md:right-8 z-[99999] px-3 py-2.5 sm:px-4 sm:py-3 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-700/80 hover:border-[#ffd89b]/60 text-white shadow-2xl flex items-center gap-2 sm:gap-3 transition-all hover:scale-105 active:scale-95 group"
      >
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl btn-theme-primary flex items-center justify-center shrink-0 font-black shadow-md">
          <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950" />
        </div>
        <div className="text-left">
          <div className="text-xs font-bold text-white group-hover:text-[#ffd89b] transition-colors flex items-center gap-1.5">
            Guitar Coach
          </div>
          <div className="text-[10px] text-emerald-400 font-medium flex items-center gap-1 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Online
          </div>
        </div>
      </button>
    );
  }

  return (
    <div id="ai-tutor-chat" className="fixed bottom-0 right-0 left-0 sm:bottom-6 sm:right-6 sm:left-auto z-[99999] w-full sm:w-[380px] h-[80vh] sm:h-[600px] max-h-screen bg-slate-900 border-t sm:border border-slate-700 sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
      {/* Header */}
      <div className="bg-slate-900 p-3.5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg btn-theme-primary flex items-center justify-center font-black shadow-md">
            <Bot className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              Guitara AI Guitar Coach
            </h3>
            <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Online & Ready
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsOpen(false)}
          title="Close chat"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chat History */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-theme bg-slate-950">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'ai' && (
              <div className="w-7 h-7 rounded-lg bg-[#19547b]/40 border border-[#ffd89b]/40 text-[#ffd89b] flex items-center justify-center shrink-0 text-xs font-bold mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'btn-theme-primary font-bold rounded-tr-none shadow-md'
                  : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <span className="text-[9px] opacity-60 block text-right mt-1.5 font-mono">
                {msg.timestamp}
              </span>

              {/* Suggestion Chips */}
              {msg.suggestions && msg.suggestions.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-800 space-y-1.5">
                  <span className="text-[10px] font-bold text-[#ffd89b] uppercase tracking-wider block">
                    Suggested questions:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(sug)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-[#ffd89b] hover:text-slate-950 text-slate-200 text-[10px] font-semibold transition-all border border-slate-700/60 text-left"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {msg.sender === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 text-xs font-bold mt-1 border border-slate-700">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2 items-center text-xs text-[#ffd89b] italic bg-slate-900 p-2.5 rounded-xl border border-slate-800 w-fit">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            Guitara is analyzing finger placement & guitar tips...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 bg-slate-900 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask about finger placement, chord tips, songs..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#ffd89b] focus:ring-1 focus:ring-[#ffd89b]"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-xl btn-theme-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
          >
            <Send className="w-4 h-4 text-slate-950" />
          </button>
        </form>
      </div>
    </div>
  );
};
