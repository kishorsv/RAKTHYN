import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Heart, 
  ShieldCheck,
  Droplet,
  MessageSquare
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { BloodGroup } from '../../types';
import { BLOOD_COMPATIBILITY } from '../../data/mockData';

interface Message {
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export const AiNavigator: React.FC = () => {
  const { t, language } = useLanguage();

  const [activeTab, setActiveTab] = useState<'chat' | 'eligibility' | 'calculator'>('chat');

  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: "Namaste! I am the RaktSeva AI Health Navigator. I can help you check blood compatibility, determine if you are eligible to donate today, or answer medical questions regarding voluntary blood donation in India.",
      time: "Just now"
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Eligibility Quiz State
  const [quizAnswers, setQuizAnswers] = useState({
    age: '',
    weight: '',
    lastDonatedDays: '',
    hasAlcoholIn24h: false,
    hasMajorSurgeryIn6m: false,
    hasTattooIn6m: false
  });
  const [quizResult, setQuizResult] = useState<{ eligible: boolean; reasons: string[] } | null>(null);

  // Calculator State
  const [calcBloodGroup, setCalcBloodGroup] = useState<BloodGroup>('O+');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userText = inputMessage;
    const newMsg: Message = {
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);
    setInputMessage('');
    setIsTyping(true);

    setTimeout(() => {
      let reply = "Thank you for asking. Voluntary blood donation in India takes only 10-15 minutes and can save up to 3 lives. Please stay hydrated and rest for 15 minutes after donation.";
      const lower = userText.toLowerCase();

      if (lower.includes('o-') || lower.includes('o negative')) {
        reply = "O-Negative is the Universal Red Blood Cell Donor! In emergencies where the patient's blood type is unknown, O- blood is the safest and most urgently requested type.";
      } else if (lower.includes('ab+') || lower.includes('ab positive')) {
        reply = "AB-Positive is the Universal Recipient! Patients with AB+ can receive red blood cells from any blood group (O, A, B, AB). Furthermore, AB+ individuals are Universal Plasma Donors!";
      } else if (lower.includes('frequency') || lower.includes('how often') || lower.includes('interval')) {
        reply = "According to Indian National Blood Transfusion Council (NBTC) guidelines: Healthy adult men can donate whole blood every 3 months (90 days), and women can donate every 4 months (120 days).";
      } else if (lower.includes('diet') || lower.includes('eat') || lower.includes('food') || lower.includes('water')) {
        reply = "Before donating: Drink 500ml of water or fruit juice, and eat a light meal rich in iron within 2-3 hours. Avoid fatty foods or alcohol 24 hours prior.";
      } else if (lower.includes('kannada') || lower.includes('kannada')) {
        reply = "ರಕ್ತದಾನವು ಪರಮದಾನ. ಭಾರತದಲ್ಲಿ 18 ರಿಂದ 65 ವರ್ಷ ವಯಸ್ಸಿನ, 45 ಕೆಜಿಗಿಂತ ಹೆಚ್ಚು ತೂಕವಿರುವ ಆರೋಗ್ಯವಂತ ಪ್ರತಿಯೊಬ್ಬರೂ ರಕ್ತದಾನ ಮಾಡಬಹುದು.";
      } else if (lower.includes('hindi') || lower.includes('rakth')) {
        reply = "रक्तदान महादान है। 18 से 65 वर्ष के स्वस्थ व्यक्ति जिनका वजन 45 किग्रा से अधिक है, वे रक्तदान कर सकते हैं। एक बार का रक्तदान 3 जिंदगियां बचा सकता है।";
      }

      setMessages(prev => [
        ...prev,
        {
          sender: 'ai',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 800);
  };

  const handleCheckEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const age = parseInt(quizAnswers.age);
    const weight = parseFloat(quizAnswers.weight);
    const days = parseInt(quizAnswers.lastDonatedDays || '999');

    const reasons: string[] = [];
    if (age < 18 || age > 65) reasons.push("Age must be between 18 and 65 years.");
    if (weight < 45) reasons.push("Weight must be at least 45 kg for safe whole blood donation.");
    if (days < 90) reasons.push("At least 90 days must have passed since your last donation.");
    if (quizAnswers.hasAlcoholIn24h) reasons.push("No alcohol consumption allowed within 24 hours prior to donation.");
    if (quizAnswers.hasMajorSurgeryIn6m) reasons.push("A 6-month deferral applies following major surgeries.");
    if (quizAnswers.hasTattooIn6m) reasons.push("A 6-month deferral applies after new tattoos or piercings.");

    setQuizResult({
      eligible: reasons.length === 0,
      reasons
    });
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles size={14} />
          RaktSeva AI Health Navigator
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Intelligent Healthcare & Blood Advisory
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Instant answers to medical eligibility, transfusion compatibility, and voluntary donation guidelines.
        </p>

        {/* Tab Switcher */}
        <div className="flex items-center justify-center gap-2 mt-6 p-1.5 bg-slate-100 rounded-2xl max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'chat' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AI Medical Chat
          </button>
          <button
            onClick={() => setActiveTab('eligibility')}
            className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'eligibility' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Eligibility Quiz
          </button>
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex-1 py-2 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'calculator' ? 'bg-white text-red-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Compatibility Check
          </button>
        </div>
      </div>

      {/* Tab 1: AI Chat */}
      {activeTab === 'chat' && (
        <div className="bg-white rounded-3xl border border-rose-100 shadow-card flex flex-col h-[520px]">
          {/* Chat Messages */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Bot size={18} />
                  </div>
                )}
                <div
                  className={`max-w-md p-4 rounded-2xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-red-600 text-white rounded-tr-xs'
                      : 'bg-slate-50 text-slate-800 border border-slate-100 rounded-tl-xs'
                  }`}
                >
                  <p className="font-medium whitespace-pre-line">{m.text}</p>
                  <span className={`block text-[10px] mt-1 text-right ${m.sender === 'user' ? 'text-red-200' : 'text-slate-400'}`}>
                    {m.time}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2 items-center text-xs text-slate-400">
                <div className="w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                  <Bot size={15} />
                </div>
                <span>RaktSeva AI is typing...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-5 py-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto text-[11px]">
            <span className="text-slate-400 shrink-0">Quick Questions:</span>
            <button
              onClick={() => setInputMessage("Who is the universal blood donor?")}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-red-600 shrink-0 font-medium"
            >
              Universal donor?
            </button>
            <button
              onClick={() => setInputMessage("How often can I donate blood in India?")}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-red-600 shrink-0 font-medium"
            >
              Donation interval?
            </button>
            <button
              onClick={() => setInputMessage("What should I eat before donating blood?")}
              className="px-3 py-1 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-red-600 shrink-0 font-medium"
            >
              Diet before donation?
            </button>
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 flex items-center gap-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask about blood groups, donation rules, precautions..."
              className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden focus:bg-white focus:border-red-500"
            />
            <button
              type="submit"
              className="p-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white shadow-md transition shrink-0"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Eligibility Quiz */}
      {activeTab === 'eligibility' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-card max-w-xl mx-auto">
          <h3 className="text-lg font-black text-slate-900 mb-2">Check If You Can Donate Today</h3>
          <p className="text-xs text-slate-500 mb-6">
            Based on the Indian National Blood Transfusion Council guidelines.
          </p>

          <form onSubmit={handleCheckEligibility} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Age (Years)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 24"
                  value={quizAnswers.age}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, age: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Weight (Kg)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 60"
                  value={quizAnswers.weight}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, weight: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Days Since Last Donation (leave blank if first time)</label>
              <input
                type="number"
                placeholder="e.g. 120"
                value={quizAnswers.lastDonatedDays}
                onChange={(e) => setQuizAnswers({ ...quizAnswers, lastDonatedDays: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-hidden"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quizAnswers.hasAlcoholIn24h}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, hasAlcoholIn24h: e.target.checked })}
                  className="w-4 h-4 text-red-600 rounded-sm"
                />
                <span>Consumed alcohol in the past 24 hours</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quizAnswers.hasMajorSurgeryIn6m}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, hasMajorSurgeryIn6m: e.target.checked })}
                  className="w-4 h-4 text-red-600 rounded-sm"
                />
                <span>Underwent major surgery in the last 6 months</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={quizAnswers.hasTattooIn6m}
                  onChange={(e) => setQuizAnswers({ ...quizAnswers, hasTattooIn6m: e.target.checked })}
                  className="w-4 h-4 text-red-600 rounded-sm"
                />
                <span>Got a tattoo or acupuncture in the last 6 months</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition"
            >
              Check My Eligibility
            </button>
          </form>

          {quizResult && (
            <div className={`mt-6 p-5 rounded-2xl border ${quizResult.eligible ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
              <div className="flex items-center gap-2 font-black text-sm mb-2">
                {quizResult.eligible ? (
                  <>
                    <CheckCircle2 size={20} className="text-emerald-600" />
                    <span>You Are Eligible to Donate Blood!</span>
                  </>
                ) : (
                  <>
                    <XCircle size={20} className="text-red-600" />
                    <span>Temporarily Deferred from Donating</span>
                  </>
                )}
              </div>

              {quizResult.eligible ? (
                <p className="text-xs">
                  Congratulations! You meet all health criteria for whole blood donation. Your donation can save lives today.
                </p>
              ) : (
                <ul className="list-disc list-inside text-xs space-y-1">
                  {quizResult.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Compatibility Check */}
      {activeTab === 'calculator' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-rose-100 shadow-card max-w-xl mx-auto">
          <h3 className="text-lg font-black text-slate-900 mb-2">Blood Group Compatibility Quick Tool</h3>
          <p className="text-xs text-slate-500 mb-6">Select your blood type to review transfusion matches:</p>

          <div className="grid grid-cols-5 gap-2 mb-6">
            {(['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+', 'Bombay (hh)'] as BloodGroup[]).map(g => (
              <button
                key={g}
                onClick={() => setCalcBloodGroup(g)}
                className={`py-2 rounded-xl text-xs font-black transition ${
                  calcBloodGroup === g ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-50 text-slate-700 border border-slate-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-red-50 border border-red-100">
              <span className="text-[11px] font-bold text-red-700 uppercase block mb-1">
                {calcBloodGroup} Can Safely Donate To:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {BLOOD_COMPATIBILITY[calcBloodGroup].canGiveTo.map(t => (
                  <span key={t} className="px-3 py-1 rounded-lg bg-red-600 text-white font-black text-xs">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-bold text-slate-700 uppercase block mb-1">
                {calcBloodGroup} Can Safely Receive From:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {BLOOD_COMPATIBILITY[calcBloodGroup].canReceiveFrom.map(t => (
                  <span key={t} className="px-3 py-1 rounded-lg bg-slate-900 text-white font-black text-xs">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
