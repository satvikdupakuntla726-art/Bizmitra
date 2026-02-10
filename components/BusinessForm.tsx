
import React, { useState } from 'react';
import { BusinessDetails, SkillLevel, Language } from '../types';
import { translations } from '../services/translations';

interface BusinessFormProps {
  onSubmit: (details: BusinessDetails) => void;
  language: Language;
}

const BusinessForm: React.FC<BusinessFormProps> = ({ onSubmit, language }) => {
  const t = translations[language];
  const [details, setDetails] = useState<BusinessDetails>({
    name: '',
    budget: '',
    location: '',
    skillLevel: SkillLevel.BEGINNER
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (details.name && details.budget && details.location) {
      onSubmit(details);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl border-t-8 border-saffron border-b-8 border-indiaGreen max-w-md w-full animate-fade-in relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
         <i className="fas fa-dharmachakra text-6xl text-ashokaBlue dark:text-white chakra-spin"></i>
      </div>
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-2xl">
          <i className="fas fa-handshake text-saffron text-xl"></i>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 font-brand">{t.formTitle}</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 ml-1">{t.formName}</label>
          <input
            type="text"
            placeholder={t.formPlaceholderName}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
            value={details.name}
            onChange={(e) => setDetails({ ...details, name: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 ml-1">{t.formBudget}</label>
          <input
            type="text"
            placeholder={t.formPlaceholderBudget}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
            value={details.budget}
            onChange={(e) => setDetails({ ...details, budget: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 ml-1">{t.formLocation}</label>
          <input
            type="text"
            placeholder={t.formPlaceholderLocation}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
            value={details.location}
            onChange={(e) => setDetails({ ...details, location: e.target.value })}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 ml-1">{t.formExperience}</label>
          <select
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-orange-100 dark:focus:ring-orange-900/30 focus:border-saffron outline-none transition-all"
            value={details.skillLevel}
            onChange={(e) => setDetails({ ...details, skillLevel: e.target.value })}
          >
            {Object.values(SkillLevel).map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-saffron hover:bg-darkSaffron text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-100 dark:shadow-none transition-all flex items-center justify-center gap-2 group mt-4"
        >
          <span>{t.formButton}</span>
          <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
        </button>
      </form>
    </div>
  );
};

export default BusinessForm;
