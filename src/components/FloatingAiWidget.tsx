import React, { useState } from 'react';
import { Sparkles, X, Maximize2, MessageSquare, ChevronDown } from 'lucide-react';
import { AiChatPanel } from './AiChatPanel';

interface FloatingAiWidgetProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const FloatingAiWidget: React.FC<FloatingAiWidgetProps> = ({
  currentPage,
  onNavigate,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // If user is already on the dedicated full-page AI assistant, hide the floating widget
  if (currentPage === 'ai-assistant') {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 px-4 py-3 bg-zinc-950 hover:bg-zinc-900 text-white rounded-full shadow-2xl border border-zinc-800 transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500"
          aria-label="Open RAKTHYN AI Assistant"
        >
          {/* Subtle Crimson Pulse Glow */}
          <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-red-600 to-rose-700 opacity-60 blur-xs group-hover:opacity-100 transition duration-300" />

          <div className="relative flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-black tracking-tight text-white leading-none">
                RAKTHYN <span className="text-red-500">AI</span>
              </span>
              <span className="text-[10px] text-zinc-400 font-medium">Assistant</span>
            </div>
          </div>
        </button>
      )}

      {/* Expanded Floating Chat Panel */}
      {isOpen && (
        <div className="w-[92vw] sm:w-[400px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-zinc-300 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-zinc-950 text-white p-4 border-b border-zinc-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-black text-white tracking-tight">RAKTHYN AI</h3>
                  <span className="bg-red-950/80 text-red-400 border border-red-800 text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                    Online
                  </span>
                </div>
                <p className="text-[10.5px] text-zinc-400">Innovation That Connects Lives</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-zinc-400">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onNavigate('ai-assistant');
                }}
                className="p-1.5 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                title="Open full page assistant"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                title="Close chat"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Panel Content */}
          <div className="flex-1 overflow-hidden">
            <AiChatPanel
              onNavigate={(page) => {
                setIsOpen(false);
                onNavigate(page);
              }}
              onClose={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
