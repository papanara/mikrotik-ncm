import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
    LayoutDashboard, Router, ClipboardList, Bell,
    RotateCcw, Settings, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import './Sidebar.css';

const navItems = [
    { path: '/', icon: LayoutDashboard, labelKey: 'nav.dashboard' },
    { path: '/devices', icon: Router, labelKey: 'nav.devices' },
    { path: '/changelog', icon: ClipboardList, labelKey: 'nav.changelog' },
    { path: '/alerts', icon: Bell, labelKey: 'nav.alerts' },
    { path: '/rollback', icon: RotateCcw, labelKey: 'nav.rollback' },
    { path: '/settings', icon: Settings, labelKey: 'nav.settings' },
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const { t } = useI18n();
    const location = useLocation();

    return (
        <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
            <div className="sidebar__header">
                <div className="sidebar__logo">
                    <div className="sidebar__logo-icon">
                        <Router size={22} />
                    </div>
                    {!collapsed && <span className="sidebar__logo-text">NCM</span>}
                </div>
                <button
                    className="sidebar__toggle"
                    onClick={() => setCollapsed(!collapsed)}
                    aria-label="Toggle sidebar"
                >
                    {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
                </button>
            </div>

            <nav className="sidebar__nav">
                {navItems.map(({ path, icon: Icon, labelKey }) => {
                    const isActive = path === '/'
                        ? location.pathname === '/'
                        : location.pathname.startsWith(path);

                    return (
                        <NavLink
                            key={path}
                            to={path}
                            className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
                            title={collapsed ? t(labelKey) : undefined}
                        >
                            <Icon size={20} className="sidebar__link-icon" />
                            {!collapsed && <span className="sidebar__link-label">{t(labelKey)}</span>}
                            {isActive && <div className="sidebar__indicator" />}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sidebar__footer">
                {!collapsed && (
                    <div className="sidebar__version">
                        <span className="text-sm text-secondary">MikroTik NCM v1.0</span>
                    </div>
                )}
            </div>
        </aside>
    );
}
