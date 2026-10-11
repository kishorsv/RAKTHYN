import React, { useState } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageOption } from '../contexts/LanguageContext';
import { Globe, Search, Check, ChevronDown, Volume2, Mic } from 'lucide-react';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage, t, speakText, startVoiceSearch } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceListening, setVoiceListening] = useState(false);

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const filteredLanguages = SUPPORTED_LANGUAGES.filter(
    (l) =>
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-100 bg-rose-50/50 hover:bg-rose-100/60 text-xs font-bold text-gray-800 transition-colors shadow-sm"
        title="Change Language / ಭಾಷೆಯನ್ನು ಬದಲಾಯಿಸಿ"
      >
        <Globe className="w-3.5 h-3.5 text-red-600 shrink-0" />
        <span className="hidden sm:inline font-semibold">{activeLang.nativeName}</span>
        <span className="sm:hidden font-semibold">{activeLang.code.toUpperCase()}</span>
        <ChevronDown className={`w-3 h-3 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => {
              setIsOpen(false);
              setSearchQuery('');
            }}
          />
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-rose-100 z-50 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-red-600" />
                <span className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Select Language / ಭಾಷೆ / भाषा
                </span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setSearchQuery('');
                }}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Search input for languages */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search 28+ languages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
              />
              <button
                type="button"
                onClick={() => {
                  setVoiceListening(true);
                  startVoiceSearch(
                    (text) => {
                      setSearchQuery(text);
                      setVoiceListening(false);
                    },
                    () => setVoiceListening(false)
                  );
                }}
                className={`absolute right-2.5 top-2.5 p-1 rounded-lg transition-colors ${
                  voiceListening ? 'bg-red-600 text-white animate-pulse' : 'text-gray-400 hover:text-red-600'
                }`}
                title="Voice search language"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Language list grouped or scrolled */}
            <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
              {filteredLanguages.length === 0 ? (
                <div className="text-center py-6 text-xs text-gray-500">No languages found matching "{searchQuery}"</div>
              ) : (
                filteredLanguages.map((l) => {
                  const isSelected = l.code === language;
                  return (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setIsOpen(false);
                        setSearchQuery('');
                        speakText(`Language changed to ${l.name}`);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-red-600 text-white font-bold shadow-sm'
                          : 'hover:bg-rose-50 text-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm">{l.nativeName}</span>
                        <span className={`text-[10px] ${isSelected ? 'text-red-100' : 'text-gray-500'}`}>
                          ({l.name})
                        </span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-400 text-center">
              RAKTHYN supports 28 Indian & International languages with instant translation.
            </div>
          </div>
        </>
      )}
    </div>
  );
};
