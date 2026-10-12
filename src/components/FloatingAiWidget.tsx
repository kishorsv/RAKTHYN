import React, { useState } from 'react';
import { Bot, Sparkles, X, Send, ArrowRight } from 'lucide-react';

interface FloatingAiWidgetProps {
  currentPage?: string;
  onNavigate: (page: any) => void;
}

export const FloatingAiWidget: React.FC<FloatingAiWidgetProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onNavigate('ai');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-rose-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2">
          <div className="bg-gradient-to-r from-red-600 to-rose-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <Bot size={18} />
              </div>
              <div>
                <h4 className="font-bold text-sm">RAKTHYN AI Assistant</h4>
                <p className="text-[11px] text-rose-100">Donor eligibility, compatibility & guidance</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 rounded-lg"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <p className="text-xs text-slate-600">
              Have questions about blood donation intervals, ABO compatibility, or finding local emergency donors?
            </p>

            <form onSubmit={handleAsk} className="flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about blood donation..."
                className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl flex items-center justify-center transition"
              >
                <Send size={14} />
              </button>
            </form>

            <button
              onClick={() => {
                setIsOpen(false);
                onNavigate('ai');
              }}
              className="w-full py-2 text-center text-xs text-red-600 hover:text-red-700 font-bold flex items-center justify-center gap-1.5"
            >
              <span>Open Full AI Navigator</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white rounded-full shadow-xl shadow-red-600/30 hover:shadow-red-600/50 hover:scale-105 transition-all duration-200"
      >
        <div className="relative">
          <Bot size={20} />
          <Sparkles size={11} className="absolute -top-1 -right-1 text-amber-300 animate-ping" />
        </div>
        <span className="text-xs font-bold tracking-wide hidden sm:inline">RAKTHYN AI</span>
      </button>
    </div>
  );
};

export default FloatingAiWidget;
