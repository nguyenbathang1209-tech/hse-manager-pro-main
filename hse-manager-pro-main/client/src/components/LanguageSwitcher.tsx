import { useState } from 'react';
import { getCurrentLanguage, setLanguage, languageFlags, languageNames, Language } from '@/lib/i18n';
import { ChevronDown } from 'lucide-react';

export function LanguageSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const currentLang = getCurrentLanguage();

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setIsOpen(false);
    // Trigger re-render by dispatching custom event
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { language: lang } }));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg shadow hover:shadow-md transition-shadow"
      >
        <span className="text-lg">{languageFlags[currentLang]}</span>
        <span className="text-sm font-medium text-gray-700">{languageNames[currentLang]}</span>
        <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 overflow-hidden">
          {(['vi', 'en', 'zh'] as Language[]).map((lang) => (
            <button
              key={lang}
              onClick={() => handleLanguageChange(lang)}
              className={`w-full px-4 py-2 text-left flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                currentLang === lang ? 'bg-emerald-50 border-l-4 border-emerald-600' : ''
              }`}
            >
              <span className="text-lg">{languageFlags[lang]}</span>
              <span className="text-sm font-medium text-gray-700">{languageNames[lang]}</span>
              {currentLang === lang && <span className="ml-auto text-emerald-600">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
