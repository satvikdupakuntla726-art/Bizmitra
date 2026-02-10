
import React, { useState, useMemo } from 'react';
import { login, signUp, User } from '../services/authService';

interface AuthFlowProps {
  onAuthSuccess: (user: User) => void;
}

type AuthStep = 'welcome' | 'form';
type AuthMode = 'login' | 'signup';

const AuthFlow: React.FC<AuthFlowProps> = ({ onAuthSuccess }) => {
  const [step, setStep] = useState<AuthStep>('welcome');
  const [mode, setMode] = useState<AuthMode>('login');
  
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState(''); // Mobile or Email
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: '', color: 'bg-gray-200' };
    let score = 0;
    if (password.length > 5) score++;
    if (password.length > 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    switch (score) {
      case 0:
      case 1:
        return { score: 1, label: 'Weak', color: 'bg-red-500' };
      case 2:
        return { score: 2, label: 'Fair', color: 'bg-orange-400' };
      case 3:
        return { score: 3, label: 'Good', color: 'bg-yellow-500' };
      case 4:
      case 5:
        return { score: 4, label: 'Strong', color: 'bg-indiaGreen' };
      default:
        return { score: 0, label: '', color: 'bg-gray-200' };
    }
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const cleanId = identifier.trim();
    const cleanPass = password.trim();
    const cleanName = fullName.trim();

    if (mode === 'signup' && !cleanName) {
      setError('Please enter your full name.');
      return;
    }

    if (!cleanId || !cleanPass) {
      setError('Please fill in all details.');
      return;
    }

    // Email/Mobile Validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const mobileRegex = /^[0-9]{10}$/;
    if (!emailRegex.test(cleanId) && !mobileRegex.test(cleanId)) {
      setError('Please enter a valid 10-digit mobile number or email.');
      return;
    }

    setIsLoading(true);
    try {
      const result = mode === 'signup' 
        ? await signUp(cleanName, cleanId, cleanPass)
        : await login(cleanId, cleanPass);

      if (result.success && result.user) {
        onAuthSuccess(result.user);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border-t-8 border-saffron border-b-8 border-indiaGreen transition-all duration-300 transform">
        
        {step === 'welcome' ? (
          /* Step 1: Welcome Screen */
          <div className="p-8 md:p-10 flex flex-col items-center animate-fade-in">
            <div className="bg-ashokaBlue w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl mb-6 chakra-spin">
              <i className="fas fa-dharmachakra text-4xl"></i>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white font-brand text-center">
              Welcome to <span className="text-saffron">Biz</span><span className="text-indiaGreen">Mitra</span>
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-center mt-3 text-lg leading-relaxed">
              Your friendly guide to start society-useful businesses
            </p>

            <div className="w-full space-y-4 mt-10">
              <button
                onClick={() => { setStep('form'); setMode('signup'); }}
                className="w-full py-4 rounded-2xl bg-saffron hover:bg-darkSaffron text-white font-bold text-lg shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <i className="fas fa-user-plus"></i>
                <span>Sign Up (New User)</span>
              </button>
              
              <button
                onClick={() => { setStep('form'); setMode('login'); }}
                className="w-full py-4 rounded-2xl bg-white dark:bg-slate-800 border-2 border-ashokaBlue dark:border-saffron text-ashokaBlue dark:text-saffron font-bold text-lg shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <i className="fas fa-sign-in-alt"></i>
                <span>Login (Returning User)</span>
              </button>
            </div>
            
            <p className="mt-8 text-xs text-gray-400 dark:text-gray-500 italic">
              "Building our nation, one small idea at a time."
            </p>
          </div>
        ) : (
          /* Step 2: Form Screen */
          <div className="p-8 md:p-10 animate-fade-in">
            <button 
              onClick={() => setStep('welcome')}
              className="mb-6 text-gray-400 hover:text-ashokaBlue dark:hover:text-saffron flex items-center gap-2 text-sm font-semibold transition-colors"
            >
              <i className="fas fa-chevron-left"></i>
              <span>Back</span>
            </button>

            {/* Mode Switcher Tabs */}
            <div className="flex bg-gray-50 dark:bg-slate-800 p-1 rounded-2xl mb-8">
              <button 
                onClick={() => setMode('login')}
                className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'login' ? 'bg-white dark:bg-slate-700 text-ashokaBlue dark:text-saffron shadow-sm' : 'text-gray-400'}`}
              >
                Login
              </button>
              <button 
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${mode === 'signup' ? 'bg-white dark:bg-slate-700 text-ashokaBlue dark:text-saffron shadow-sm' : 'text-gray-400'}`}
              >
                Sign Up
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
               <h2 className="text-2xl font-bold text-gray-800 dark:text-white font-brand">
                 {mode === 'login' ? 'Welcome Back!' : 'Join BizMitra'}
               </h2>
               <p className="text-sm text-gray-500 dark:text-gray-400">
                 {mode === 'login' ? 'Log in to continue your journey' : 'Start your entrepreneurship journey'}
               </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="animate-fade-in">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <i className="fas fa-user"></i>
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={isLoading}
                      required={mode === 'signup'}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                  Mobile Number or Email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fas fa-id-card"></i>
                  </span>
                  <input
                    type="text"
                    placeholder="9876543210 or name@email.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 ml-1">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fas fa-lock"></i>
                  </span>
                  <input
                    type="password"
                    placeholder="Enter your secret password"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-800 dark:text-white focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                  />
                </div>
                
                {mode === 'signup' && (
                  <div className="mt-2 ml-1">
                    <div className="flex gap-1 h-1 w-full mb-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div 
                          key={i} 
                          className={`flex-1 rounded-full transition-all duration-500 ${
                            i <= passwordStrength.score ? passwordStrength.color : 'bg-gray-100 dark:bg-slate-800'
                          }`}
                        ></div>
                      ))}
                    </div>
                    {passwordStrength.label && (
                      <div className="flex justify-between items-center px-1">
                        <span className={`text-[10px] font-bold uppercase tracking-tighter transition-colors duration-500 ${
                          passwordStrength.label === 'Strong' ? 'text-indiaGreen' : 
                          passwordStrength.label === 'Good' ? 'text-yellow-600' :
                          passwordStrength.label === 'Fair' ? 'text-orange-500' : 'text-red-500'
                        }`}>
                          {passwordStrength.label} Password
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/40 text-red-600 dark:text-red-400 text-sm flex items-center gap-2 animate-shake">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 mt-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
                  isLoading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : mode === 'signup' ? 'bg-saffron hover:bg-darkSaffron' : 'bg-ashokaBlue hover:opacity-90'
                } active:scale-[0.98]`}
              >
                {isLoading ? (
                  <i className="fas fa-circle-notch fa-spin"></i>
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Log In' : 'Sign Up'}</span>
                    <i className={`fas ${mode === 'login' ? 'fa-sign-in-alt' : 'fa-user-plus'}`}></i>
                  </>
                )}
              </button>
            </form>
            
            <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
              <button 
                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                className="text-ashokaBlue dark:text-saffron font-bold hover:underline"
              >
                {mode === 'login' ? 'Sign Up' : 'Log In'}
              </button>
            </p>
          </div>
        )}
      </div>
      
      {/* Decorative Tiranga Dots */}
      <div className="mt-8 flex gap-3 opacity-30">
        <div className="w-3 h-3 rounded-full bg-saffron animate-bounce"></div>
        <div className="w-3 h-3 rounded-full bg-white dark:bg-slate-700 animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-3 h-3 rounded-full bg-indiaGreen animate-bounce [animation-delay:-0.3s]"></div>
      </div>
    </div>
  );
};

export default AuthFlow;
