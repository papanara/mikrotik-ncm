import { useState } from 'react';
import { Settings as SettingsIcon, Clock, Users, Terminal, Globe, Save } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import './Settings.css';

export default function Settings() {
    const { t } = useI18n();
    const [activeTab, setActiveTab] = useState('general');

    const handleSave = () => {
        alert('Settings saved successfully!');
    };

    const renderGeneral = () => (
        <div className="step-fade-in">
            <h3 className="mb-6">{t('settings.general')}</h3>

            <div className="form-group">
                <label className="form-label">{t('settings.language')}</label>
                <select className="select w-full" style={{ maxWidth: '300px' }} defaultValue="en">
                    <option value="en">English (US)</option>
                    <option value="id">Bahasa Indonesia</option>
                </select>
                <span className="form-desc">Change the application interface language.</span>
            </div>

            <div className="form-group">
                <label className="form-label">{t('settings.timezone')}</label>
                <select className="select w-full" style={{ maxWidth: '300px' }} defaultValue="UTC">
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                    <option value="Asia/Jakarta">Asia/Jakarta (WIB)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                </select>
                <span className="form-desc">Used for displaying all timestamps and change logs.</span>
            </div>

            <div className="form-group">
                <label className="form-label">{t('settings.retention')}</label>
                <select className="select w-full" style={{ maxWidth: '300px' }} defaultValue="90">
                    <option value="30">30 Days</option>
                    <option value="90">90 Days</option>
                    <option value="180">180 Days</option>
                    <option value="365">1 Year</option>
                </select>
                <span className="form-desc">How long to keep configuration snapshots before automatic deletion.</span>
            </div>

            <div className="mt-8 pt-4 border-t border-default">
                <button className="btn btn--primary" onClick={handleSave}>
                    <Save size={16} /> {t('settings.save')}
                </button>
            </div>
        </div>
    );

    const renderScheduler = () => (
        <div className="step-fade-in">
            <h3 className="mb-6">{t('settings.scheduler')}</h3>

            <div className="form-group">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <label className="form-label mb-0">Enable Global Auto-Polling</label>
                        <span className="form-desc mt-0">Automatically fetch configurations from all active devices.</span>
                    </div>
                    <label className="toggle-switch">
                        <input type="checkbox" defaultChecked />
                        <span className="toggle-slider"></span>
                    </label>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label className="form-label">Default Polling Interval</label>
                    <select className="select w-full" defaultValue="24h">
                        <option value="1h">Every 1 Hour</option>
                        <option value="6h">Every 6 Hours</option>
                        <option value="12h">Every 12 Hours</option>
                        <option value="24h">Every 24 Hours</option>
                    </select>
                </div>
            </div>

            <div className="mt-8 pt-4 border-t border-default">
                <button className="btn btn--primary" onClick={handleSave}>
                    <Save size={16} /> {t('settings.save')}
                </button>
            </div>
        </div>
    );

    const renderUsers = () => (
        <div className="step-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h3 className="mb-0">{t('settings.users')}</h3>
                <button className="btn btn--secondary btn--sm">Add User</button>
            </div>

            <table className="w-full">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>
                            <div className="flex items-center gap-3">
                                <div className="user-avatar">A</div>
                                <strong>Admin</strong>
                            </div>
                        </td>
                        <td>admin@ncm.local</td>
                        <td><span className="badge badge--critical">Superadmin</span></td>
                        <td><span className="badge badge--online">Active</span></td>
                        <td><button className="btn btn--ghost btn--sm">Edit</button></td>
                    </tr>
                    <tr>
                        <td>
                            <div className="flex items-center gap-3">
                                <div className="user-avatar" style={{ background: 'var(--accent-green-subtle)', color: 'var(--accent-green)' }}>T</div>
                                <strong>Teknisi A</strong>
                            </div>
                        </td>
                        <td>teknisi.a@ncm.local</td>
                        <td><span className="badge badge--medium">Operator</span></td>
                        <td><span className="badge badge--online">Active</span></td>
                        <td><button className="btn btn--ghost btn--sm">Edit</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    );

    const renderSyslog = () => (
        <div className="step-fade-in">
            <h3 className="mb-6">{t('settings.syslog')}</h3>

            <div className="card bg-secondary mb-6 border-blue">
                <div className="flex items-start gap-3">
                    <Terminal size={20} className="text-blue mt-1" />
                    <div>
                        <h4 className="mb-1 text-blue">Syslog Receiver Status</h4>
                        <p className="text-sm text-secondary m-0">
                            The internal syslog server is <strong>Running</strong> on <code>0.0.0.0:514 (UDP)</code>.
                            Point your MikroTik devices to this IP to enable real-time change detection.
                        </p>
                    </div>
                </div>
            </div>

            <div className="form-group">
                <label className="form-label">MikroTik Logging Rule Setup</label>
                <span className="form-desc mb-2">Run this command in your MikroTik terminal to send config change events to NCM.</span>
                <div className="p-3 bg-primary font-mono text-sm rounded border border-default text-primary">
                    /system logging action add name=ncm remote=192.168.1.100 target=remote<br />
                    /system logging add action=ncm topics=system,info,account
                </div>
            </div>

            <div className="mt-8 pt-4 border-t border-default">
                <button className="btn btn--primary" onClick={handleSave}>
                    <Save size={16} /> {t('settings.save')}
                </button>
            </div>
        </div>
    );

    // Sidebar Config
    const tabs = [
        { id: 'general', icon: Globe, label: t('settings.general') },
        { id: 'scheduler', icon: Clock, label: t('settings.scheduler') },
        { id: 'users', icon: Users, label: t('settings.users') },
        { id: 'syslog', icon: Terminal, label: t('settings.syslog') },
    ];

    return (
        <div className="page-enter settings-page">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-secondary text-secondary border border-default rounded-lg">
                    <SettingsIcon size={24} />
                </div>
                <div>
                    <h2 style={{ margin: 0 }}>{t('settings.title')}</h2>
                    <p className="text-secondary text-sm m-0">Manage system-wide preferences and configurations</p>
                </div>
            </div>

            <div className="settings-layout">
                {/* Sidebar */}
                <div className="settings-sidebar">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                className={`settings-tab ${activeTab === tab.id ? 'settings-tab--active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Content */}
                <div className="settings-content">
                    {activeTab === 'general' && renderGeneral()}
                    {activeTab === 'scheduler' && renderScheduler()}
                    {activeTab === 'users' && renderUsers()}
                    {activeTab === 'syslog' && renderSyslog()}
                </div>
            </div>
        </div>
    );
}
