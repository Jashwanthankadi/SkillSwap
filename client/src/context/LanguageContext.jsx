import { createContext, useContext, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
    const [lang, setLang] = useState(() => {
        const saved = localStorage.getItem('skillswap-lang');
        return saved === 'hi' ? 'hi' : 'en';
    });

    const toggleLang = () => {
        const next = lang === 'en' ? 'hi' : 'en';
        localStorage.setItem('skillswap-lang', next);
        setLang(next);
    };

    const changeLanguage = (code) => {
        localStorage.setItem('skillswap-lang', code);
        setLang(code);
    };

    /** t('key') → string in current language */
    const t = (key) => translations[lang]?.[key] ?? translations['en']?.[key] ?? key;

    return (
        <LanguageContext.Provider value={{ lang, toggleLang, changeLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;
