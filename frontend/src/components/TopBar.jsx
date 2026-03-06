import { Bell, Search, Globe, Moon, Sun } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../theme/ThemeProvider';
import './TopBar.css';

export default function TopBar() {
    const { locale, switchLocale, t } = useI18n();
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="topbar">
            <div className="topbar__search">
                <Search size={16} className="topbar__search-icon" />
                <input
                    type="text"
                    className="topbar__search-input"
                    placeholder={t('devices.search')}
                />
            </div>

            <div className="topbar__actions">
                {/* Theme Switcher */}
                <button
                    className="topbar__icon-btn"
                    onClick={toggleTheme}
                    title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                >
                    {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>

                {/* Language Switcher */}
                <button
                    className="topbar__lang-btn"
                    onClick={() => switchLocale(locale === 'en' ? 'id' : 'en')}
                    title={t('settings.language')}
                >
                    <Globe size={18} />
                    <span className="topbar__lang-label">{locale === 'en' ? 'EN' : 'ID'}</span>
                </button>

                {/* Notifications */}
                <button className="topbar__icon-btn" title="Notifications">
                    <Bell size={20} />
                    <span className="topbar__badge">3</span>
                </button>

                {/* User */}
                <div className="topbar__user">
                    <div className="topbar__avatar">A</div>
                    <span className="topbar__user-name">Admin</span>
                </div>
            </div>
        </header>
    );
}
