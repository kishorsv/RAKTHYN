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
        className="h-8.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12.5px] font-medium flex items-center gap-1.5 transition-colors"
        title="Change Language / ಭಾಷೆಯನ್ನು ಬದಲಾಯಿಸಿ"
      >
        <Globe className="w-3.5 h-3.5 text-red-600 shrink-0" />
        <span className="hidden sm:inline">{activeLang.nativeName}</span>
        <span className="sm:hidden">{activeLang.code.toUpperCase()}</span>
        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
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
          <div className="absolute right-0 mt-1.5 w-76 bg-white rounded-xl shadow-lg border border-slate-200/90 z-50 p-3 space-y-2.5 animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-red-600" />
                <span className="text-[12px] font-semibold text-slate-900">
                  Select Language / ಭಾಷೆ
                </span>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setSearchQuery('');
                }}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold px-1"
              >
                ✕
              </button>
            </div>

            {/* Search input for languages */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search languages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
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
                className={`absolute right-2 top-2 p-0.5 rounded transition-colors ${
                  voiceListening ? 'bg-red-600 text-white animate-pulse' : 'text-slate-400 hover:text-red-600'
                }`}
                title="Voice search language"
              >
                <Mic className="w-3 h-3" />
              </button>
            </div>

            {/* Language list grouped or scrolled */}
            <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5">
              {filteredLanguages.length === 0 ? (
                <div className="text-center py-4 text-[12px] text-slate-400">No languages found matching "{searchQuery}"</div>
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
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[12.5px] transition-colors ${
                        isSelected
                          ? 'bg-red-50 text-red-700 font-medium border border-red-200/80'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{l.nativeName}</span>
                        <span className={`text-[11px] ${isSelected ? 'text-red-600' : 'text-slate-400'}`}>
                          ({l.name})
                        </span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-red-600 shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 text-[10.5px] text-slate-400 text-center">
              Supports 28 Indian & International languages
            </div>
          </div>
        </>
      )}
    </div>
  );
};
