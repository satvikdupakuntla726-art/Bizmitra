
import React, { useState, useCallback, useEffect } from 'react';
import { BusinessDetails, Message, Language, BusinessInsights } from './types';
import BusinessForm from './components/BusinessForm';
import ChatInterface from './components/ChatInterface';
import AuthFlow from './components/AuthFlow';
import ProfileModal from './components/ProfileModal';
import { streamGeminiResponse, fetchBusinessInsights } from './services/geminiService';
import { GenerateContentResponse } from '@google/genai';
import { User } from './services/authService';
import { translations } from './services/translations';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [langConfirm, setLangConfirm] = useState<string | null>(null);
  const [insights, setInsights] = useState<BusinessInsights | null>(null);
  
  const t = translations[currentLanguage];

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: t.initialGreeting,
      timestamp: new Date()
    }
  ]);

  const [isTyping, setIsTyping] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const getPersonalizedGreeting = () => {
    if (!currentUser) return t.welcome;
    const hour = new Date().getHours();
    let greet = t.welcome;
    if (hour < 12) greet = t.morning;
    else if (hour < 17) greet = t.afternoon;
    else greet = t.evening;

    if (currentLanguage === 'te') return `నమస్తే ${currentUser.fullName} గారు`;
    if (currentLanguage === 'hi') return `नमस्ते ${currentUser.fullName}`;
    return `${greet}, ${currentUser.fullName}`;
  };

  // Sync initial greeting
  useEffect(() => {
    if (!showChat && messages.length === 1) {
      setMessages([{
        role: 'model',
        content: t.initialGreeting,
        timestamp: new Date()
      }]);
    }
  }, [currentLanguage, t.initialGreeting, showChat]);

  // Handle language confirmation toast
  useEffect(() => {
    setLangConfirm(t.langConfirmation);
    const timer = setTimeout(() => setLangConfirm(null), 3000);
    return () => clearTimeout(timer);
  }, [currentLanguage]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.remove('light-bg');
      document.body.classList.add('dark-bg');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-bg');
      document.body.classList.add('light-bg');
    }
  }, [isDarkMode]);

  const handleLogout = () => {
    setCurrentUser(null);
    resetForm();
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  const handleBusinessSubmit = async (details: BusinessDetails) => {
    setShowChat(true);
    setIsTyping(true);
    
    // Fetch insights in parallel for UI sections
    fetchBusinessInsights(details, currentLanguage).then(setInsights);

    const userMsg: Message = {
      role: 'user',
      content: `I want to start "${details.name}" in ${details.location} with a budget of ${details.budget}. I am a ${details.skillLevel}.`,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);

    try {
      const stream = await streamGeminiResponse([userMsg], currentLanguage, details);
      let fullResponse = '';
      
      const modelMsg: Message = {
        role: 'model',
        content: '',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, modelMsg]);

      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
          fullResponse += text;
          setMessages(prev => {
            const last = prev[prev.length - 1];
            return [...prev.slice(0, -1), { ...last, content: fullResponse }];
          });
        }
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "I'm sorry, friend. There was a small hitch. Please try again, I'm waiting for your question.",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = useCallback(async (text: string) => {
    setIsTyping(true);
    const userMsg: Message = {
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    
    const currentMessages = [...messages, userMsg];
    setMessages(currentMessages);

    try {
      const stream = await streamGeminiResponse(currentMessages, currentLanguage);
      let fullResponse = '';
      
      const modelMsg: Message = {
        role: 'model',
        content: '',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, modelMsg]);

      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
          fullResponse += text;
          setMessages(prev => {
            const last = prev[prev.length - 1];
            return [...prev.slice(0, -1), { ...last, content: fullResponse }];
          });
        }
      }
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "Ah, something went wrong. Don't worry, just ask me again in a different way. I'm listening.",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  }, [messages, currentLanguage]);

  const resetForm = () => {
    setShowChat(false);
    setInsights(null);
    setMessages([
      {
        role: 'model',
        content: `${t.welcome}${currentUser ? `, ${currentUser.fullName}` : ''}! ${t.initialGreeting}`,
        timestamp: new Date()
      }
    ]);
  };

  if (!currentUser) {
    return <AuthFlow onAuthSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className={`min-h-screen flex flex-col items-center pb-12 transition-colors duration-300`}>
      {/* Language Confirmation Toast */}
      {langConfirm && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] animate-bounce">
          <div className="bg-ashokaBlue text-white px-6 py-2 rounded-full shadow-2xl font-bold flex items-center gap-2">
            <i className="fas fa-smile text-saffron"></i>
            <span>{langConfirm}</span>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="w-full bg-white dark:bg-slate-900 border-b-4 border-indiaGreen py-4 px-6 flex justify-between items-center sticky top-0 z-50 shadow-md transition-colors duration-300">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={resetForm}>
          <div className="bg-ashokaBlue w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg chakra-spin">
            <i className="fas fa-dharmachakra"></i>
          </div>
          <span className="text-xl font-bold font-brand text-gray-800 dark:text-gray-100 tracking-tight flex items-center">
            {t.appTitle.substring(0, 3)}<span className="text-saffron">{t.appTitle.substring(3)}</span>
          </span>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="relative group">
            <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-gray-100 dark:border-slate-700 cursor-pointer hover:border-saffron transition-all">
              <i className="fas fa-language text-ashokaBlue dark:text-saffron"></i>
              <span className="text-xs font-bold uppercase text-gray-600 dark:text-gray-300">
                {currentLanguage === 'en' ? 'EN' : currentLanguage === 'hi' ? 'HI' : 'TE'}
              </span>
              <i className="fas fa-chevron-down text-[10px] text-gray-400"></i>
            </div>
            <div className="absolute right-0 top-full mt-2 w-32 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all z-50 overflow-hidden">
              <button onClick={() => setCurrentLanguage('en')} className={`w-full text-left px-4 py-2.5 text-xs font-bold hover:bg-orange-50 dark:hover:bg-slate-700 transition-colors ${currentLanguage === 'en' ? 'text-saffron' : 'text-gray-600 dark:text-gray-300'}`}>English</button>
              <button onClick={() => setCurrentLanguage('hi')} className={`w-full text-left px-4 py-2.5 text-xs font-bold hover:bg-orange-50 dark:hover:bg-slate-700 transition-colors ${currentLanguage === 'hi' ? 'text-saffron' : 'text-gray-600 dark:text-gray-300'}`}>हिन्दी (Hindi)</button>
              <button onClick={() => setCurrentLanguage('te')} className={`w-full text-left px-4 py-2.5 text-xs font-bold hover:bg-orange-50 dark:hover:bg-slate-700 transition-colors ${currentLanguage === 'te' ? 'text-saffron' : 'text-gray-600 dark:text-gray-300'}`}>తెలుగు (Telugu)</button>
            </div>
          </div>

          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-ashokaBlue dark:text-saffron">
            <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-lg`}></i>
          </button>
          
          <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-gray-100 dark:border-slate-700 group relative">
            <span className="hidden sm:inline text-sm font-semibold text-gray-600 dark:text-gray-300">
              {currentUser.fullName}
            </span>
            <button onClick={() => setIsProfileModalOpen(true)} className="text-gray-400 hover:text-ashokaBlue dark:hover:text-saffron transition-colors p-1" title={t.editProfile}>
              <i className="fas fa-user-edit"></i>
            </button>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors p-1" title={t.logout}>
              <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Profile Modal */}
      {isProfileModalOpen && <ProfileModal user={currentUser} onClose={() => setIsProfileModalOpen(false)} onUpdate={handleProfileUpdate} />}

      {/* Main Content */}
      <main className="w-full max-w-6xl px-4 mt-8 flex flex-col items-center">
        {!showChat ? (
          <div className="flex flex-col md:flex-row items-center gap-12 mt-4 md:mt-12">
            <div className="max-w-md text-center md:text-left space-y-6">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white leading-tight font-brand">
                {getPersonalizedGreeting()}. {t.heroHeading}
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                {t.heroSubheading}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm font-medium">
                <div className="bg-white dark:bg-slate-800 px-4 py-2 rounded-full border border-orange-200 dark:border-orange-900 text-saffron shadow-sm">{t.atmanirbhar}</div>
                <div className="bg-white dark:bg-slate-800 px-4 py-2 rounded-full border border-green-200 dark:border-green-900 text-indiaGreen shadow-sm">{t.localImpact}</div>
              </div>
            </div>
            <BusinessForm onSubmit={handleBusinessSubmit} language={currentLanguage} />
          </div>
        ) : (
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
            {/* Left Column: Chat */}
            <div className="lg:col-span-2 flex flex-col items-center gap-6">
              <button onClick={resetForm} className="text-ashokaBlue dark:text-saffron hover:bg-blue-50 dark:hover:bg-slate-800 px-4 py-2 rounded-full flex items-center gap-2 text-sm font-bold transition-all border border-ashokaBlue dark:border-saffron self-start">
                <i className="fas fa-undo"></i>
                <span>{t.resetPlan}</span>
              </button>
              <ChatInterface messages={messages} onSendMessage={handleSendMessage} isTyping={isTyping} language={currentLanguage} />
            </div>

            {/* Right Column: Mitra Insights */}
            <div className="flex flex-col gap-6">
              {/* Confidence Meter */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-xl border-l-8 border-saffron">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-1">{t.confidenceTitle}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">{t.confidenceSub}</p>
                {insights ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className={`text-xl font-bold ${insights.confidence === 'High' ? 'text-indiaGreen' : insights.confidence === 'Medium' ? 'text-saffron' : 'text-red-500'}`}>
                        {insights.confidence}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">{insights.confidenceReason}</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ${insights.confidence === 'High' ? 'bg-indiaGreen w-full' : insights.confidence === 'Medium' ? 'bg-saffron w-2/3' : 'bg-red-500 w-1/3'}`}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <div className="h-12 bg-gray-50 dark:bg-slate-800 animate-pulse rounded-xl"></div>
                )}
              </div>

              {/* Startup Roadmap */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-xl border-l-8 border-ashokaBlue">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">{t.roadmapTitle}</h3>
                <div className="space-y-4">
                  {(insights?.roadmap || [t.step1, t.step2, t.step3]).map((step, idx) => (
                    <div key={idx} className="flex gap-4 items-start">
                      <div className="w-6 h-6 rounded-full bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-ashokaBlue dark:text-saffron shrink-0 border border-ashokaBlue/20">
                        {idx + 1}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Alerts */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-xl border-l-8 border-red-500">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
                  <i className="fas fa-exclamation-triangle text-red-500"></i>
                  <span>{t.risksTitle}</span>
                </h3>
                <div className="space-y-2">
                  {(insights?.risks || []).length > 0 ? insights?.risks.map((risk, idx) => (
                    <div key={idx} className="bg-red-50 dark:bg-red-900/10 p-3 rounded-xl text-xs text-red-700 dark:text-red-300 font-bold flex gap-2 items-start">
                       <span className="text-red-400">•</span>
                       {risk}
                    </div>
                  )) : (
                    <p className="text-xs text-gray-400 italic">Thinking of potential bumps in the road...</p>
                  )}
                </div>
              </div>

              {/* Local Impact Section */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-xl border-l-8 border-indiaGreen">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-2 flex items-center gap-2">
                  <i className="fas fa-seedling text-indiaGreen"></i>
                  <span>{t.localImpact}</span>
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed italic">
                  {insights?.localImpact || "How your idea helps your community..."}
                </p>
              </div>

              {/* Why Not Section */}
              {insights?.rejectedIdeas && insights.rejectedIdeas.length > 0 && (
                <div className="bg-gray-50 dark:bg-slate-950 p-6 rounded-3xl border border-dashed border-gray-300 dark:border-slate-800">
                  <h3 className="font-bold text-gray-600 dark:text-gray-400 text-sm mb-4">{t.rejectedTitle}</h3>
                  <div className="space-y-4">
                    {insights.rejectedIdeas.map((idea, idx) => (
                      <div key={idx}>
                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200">{idea.name}</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-500">{idea.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
