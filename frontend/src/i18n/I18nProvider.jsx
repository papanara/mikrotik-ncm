import { createContext, useContext, useState, useCallback } from 'react';
import translations from './translations';

const I18nContext = createContext();

export function I18nProvider({ children }) {
    const [locale, setLocale] = useState(() => {
        return localStorage.getItem('ncm-locale') || 'en';
    });

    const t = useCallback((key) => {
        return translations[locale]?.[key] || translations.en?.[key] || key;
    }, [locale]);

    const switchLocale = useCallback((newLocale) => {
        setLocale(newLocale);
        localStorage.setItem('ncm-locale', newLocale);
    }, []);

    return (
        <I18nContext.Provider value={{ locale, t, switchLocale }}>
            {children}
        </I18nContext.Provider>
    );
}

export function useI18n() {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18n must be used within I18nProvider');
    }
    return context;
}
