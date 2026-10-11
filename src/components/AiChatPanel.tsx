import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  Heart,
  Droplet,
  Trash2,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { auth } from '../lib/firebase';
import { RakthynAIIcon } from './RakthynAIIcon';

export interface ChatMessageItem {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

interface AiChatPanelProps {
  isFullScreen?: boolean;
  onNavigate?: (page: string) => void;
  onClose?: () => void;
}

const SUGGESTED_PROMPTS = [
  'How does blood donation work?',
  'What should I know before donating blood?',
  'How can I search for O-positive donors?',
  'How do I register as a donor?',
  'How do emergency blood requests work?',
  'How can I update my donor availability?',
];

export const AiChatPanel: React.FC<AiChatPanelProps> = ({
  isFullScreen = false,
  onNavigate,
  onClose,
}) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessageItem[]>(() => {
    const saved = sessionStorage.getItem('rakthyn_ai_messages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // Fall back to default
      }
    }
    return [
      {
        id: 'welcome',
        role: 'model',
        content: `Hello! I am the **RAKTHYN AI Assistant**.

I can help you understand blood compatibility, donor eligibility, and how to use our verified voluntary donor network across India.

*Note: I provide health educational guidance, not clinical medical advice. In active emergencies, please call 112/108 or proceed to the nearest hospital.*`,
        timestamp: new Date().toISOString(),
      },
    ];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    sessionStorage.setItem('rakthyn_ai_messages', JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    setError(null);
    setInput('');

    const userMessage: ChatMessageItem = {
      id: `usr_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Prepare history for API
      const history = newMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-8)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      // Add auth header if user is logged in
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (auth.currentUser) {
        try {
          const idToken = await auth.currentUser.getIdToken();
          headers['Authorization'] = `Bearer ${idToken}`;
        } catch {
          // Send anonymously
        }
      }

      const res = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: text,
          history,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const botMessage: ChatMessageItem = {
        id: `bot_${Date.now()}`,
        role: 'model',
        content: data.reply || 'Thank you for reaching out. Please feel free to ask further questions.',
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error('AI Chat request error:', err);
      setError(err.message || 'Failed to communicate with RAKTHYN AI. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Clear your conversation history?')) {
      const resetMessages: ChatMessageItem[] = [
        {
          id: 'welcome',
          role: 'model',
          content: `Conversation reset. How can I help you today regarding blood donation or RAKTHYN features?`,
          timestamp: new Date().toISOString(),
        },
      ];
      setMessages(resetMessages);
      sessionStorage.removeItem('rakthyn_ai_messages');
      setError(null);
    }
  };

  // Helper to render markdown-like formatting simply
  const renderFormattedText = (content: string) => {
    return content.split('\n\n').map((paragraph, pIdx) => {
      // Check for bullet lists
      if (paragraph.startsWith('- ') || paragraph.startsWith('* ')) {
        const items = paragraph.split('\n').filter((l) => l.trim().length > 0);
        return (
          <ul key={pIdx} className="list-disc pl-5 space-y-1.5 my-2">
            {items.map((item, itemIdx) => {
              const cleaned = item.replace(/^[-*]\s+/, '');
              return <li key={itemIdx}>{renderInlineMarkdown(cleaned)}</li>;
            })}
          </ul>
        );
      }

      return (
        <p key={pIdx} className="my-1.5 leading-relaxed">
          {renderInlineMarkdown(paragraph)}
        </p>
      );
    });
  };

  const renderInlineMarkdown = (text: string) => {
    // Replace **bold**
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-zinc-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div className={`flex flex-col h-full bg-white ${isFullScreen ? 'rounded-2xl border border-zinc-200 shadow-sm' : ''}`}>
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs sm:text-sm">
        {/* Medical Safety Notice Banner */}
        <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-3 flex items-start gap-2.5 text-amber-900 text-xs">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-tight space-y-0.5">
            <span className="font-bold">Medical Safety Notice:</span>
            <p className="text-amber-700">
              Informational guidance only. For active clinical crises or hospital admissions, contact emergency services (112 / 108) immediately.
            </p>
          </div>
        </div>

        {/* Welcome State Icon when thread is clean */}
        {messages.length === 1 && (
          <div className="flex flex-col items-center justify-center text-center p-4 my-2 bg-gradient-to-b from-zinc-50 to-white rounded-2xl border border-zinc-100 animate-in fade-in">
            <RakthynAIIcon size={44} className="filter drop-shadow-sm mb-2" />
            <h4 className="text-sm font-black text-zinc-900 tracking-tight">RAKTHYN AI Assistant</h4>
            <p className="text-[11px] text-zinc-500 max-w-xs mt-0.5">
              Evidence-based clinical blood donation guidance and voluntary network search
            </p>
          </div>
        )}

        {/* Message Thread */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-in fade-in`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[11px] text-zinc-400 font-medium">
                {isUser ? (
                  <span>{user ? user.displayName || 'You' : 'You (Visitor)'}</span>
                ) : (
                  <span className="flex items-center gap-1.5 text-zinc-900 font-bold">
                    <RakthynAIIcon size={15} className="filter drop-shadow-2xs" />
                    <span>RAKTHYN AI</span>
                  </span>
                )}
                <span>•</span>
                <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>

              <div
                className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-3 relative group ${
                  isUser
                    ? 'bg-zinc-950 text-white rounded-tr-xs shadow-xs'
                    : 'bg-zinc-50 border border-zinc-200/80 text-zinc-800 rounded-tl-xs shadow-2xs'
                }`}
              >
                <div className="text-xs sm:text-sm">
                  {renderFormattedText(msg.content)}
                </div>

                {/* Copy Action */}
                {!isUser && (
                  <div className="flex items-center justify-end gap-2 pt-2 mt-1 border-t border-zinc-200/60 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleCopy(msg.id, msg.content)}
                      className="text-[11px] text-zinc-500 hover:text-zinc-800 flex items-center gap-1 font-semibold"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-start gap-2 animate-in fade-in">
            <div className="w-7 h-7 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0 border border-zinc-800 shadow-2xs">
              <RakthynAIIcon size={16} animated={true} />
            </div>
            <div className="bg-zinc-100 border border-zinc-200 rounded-2xl rounded-tl-xs px-4 py-3 text-xs text-zinc-600 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-bounce [animation-delay:0.4s]" />
              <span className="font-medium text-zinc-500 ml-1">Analyzing RAKTHYN clinical data...</span>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between text-xs text-red-800 animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => handleSend(messages[messages.length - 1]?.content)}
              className="text-xs font-bold text-red-700 underline flex items-center gap-1 hover:text-red-900 ml-2 shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 border-t border-zinc-100 bg-zinc-50/70 overflow-x-auto flex items-center gap-2 scrollbar-none">
        <span className="text-[11px] font-bold text-zinc-400 uppercase shrink-0">Try asking:</span>
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            disabled={loading}
            onClick={() => handleSend(prompt)}
            className="text-[11px] font-semibold text-zinc-700 bg-white hover:bg-zinc-100 border border-zinc-200 hover:border-zinc-300 rounded-full px-3 py-1 whitespace-nowrap transition-colors shrink-0 disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Composer */}
      <div className="p-3 sm:p-4 border-t border-zinc-200 bg-white">
        <div className="relative flex items-end gap-2 bg-zinc-50 border border-zinc-300 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 rounded-2xl p-2 transition-all shadow-2xs">
          <textarea
            ref={textareaRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about blood groups, donation eligibility, or finding donors..."
            className="w-full bg-transparent resize-none text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none p-1.5"
            maxLength={2000}
            disabled={loading}
          />

          <div className="flex items-center gap-1 shrink-0 pb-1 pr-1">
            <button
              type="button"
              onClick={handleClearChat}
              title="Clear conversation"
              className="p-2 text-zinc-400 hover:text-zinc-600 rounded-xl hover:bg-zinc-200/50 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="p-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white rounded-xl shadow-xs transition-colors flex items-center justify-center"
              title="Send message (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-1.5 px-1">
          <span>Press Enter to send, Shift+Enter for newline</span>
          {onNavigate && (
            <div className="flex items-center gap-3 font-semibold text-zinc-600">
              <button
                onClick={() => onNavigate('find-donors')}
                className="hover:text-red-600 flex items-center gap-0.5"
              >
                <span>Find Donors</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </button>
              <span>•</span>
              <button
                onClick={() => onNavigate('emergency')}
                className="hover:text-red-600 flex items-center gap-0.5"
              >
                <span>Emergency Broadcast</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
