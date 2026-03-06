import { useState } from 'react';
import { Bell, ShieldAlert, Send, Plus, Settings2, Webhook, Mail, MessageCircle, Monitor } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { alertHistory, alertRules, notificationChannels } from '../data/mockData';
import './Alerts.css';

export default function Alerts() {
    const { t } = useI18n();
    const [activeTab, setActiveTab] = useState('history'); // history, rules, channels

    const renderHistory = () => (
        <div className="card">
            <h3 className="mb-4">{t('alerts.history')}</h3>
            <div className="table-wrapper">
                <table>
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>{t('changelog.device')}</th>
                            <th>Message</th>
                            <th>Channel</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {alertHistory.map(alert => (
                            <tr key={alert.id}>
                                <td>{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                <td>
                                    <div className="flex items-center gap-2">
                                        <Monitor size={14} className="text-secondary" />
                                        {alert.deviceName}
                                    </div>
                                </td>
                                <td>{alert.message}</td>
                                <td>
                                    <span className="badge badge--info">{alert.channel}</span>
                                </td>
                                <td>
                                    {alert.status === 'sent' ? (
                                        <span className="badge badge--online">{t('alerts.sent')}</span>
                                    ) : (
                                        <span className="badge badge--offline">{t('alerts.failed')}</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderRules = () => (
        <div className="flex-col gap-4">
            <div className="flex justify-between items-center mb-2">
                <h3>{t('alerts.rules')}</h3>
                <button className="btn btn--primary btn--sm">
                    <Plus size={14} /> {t('alerts.newRule')}
                </button>
            </div>
            {alertRules.map(rule => (
                <div key={rule.id} className="card alert-rule-card">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h4 style={{ margin: 0 }}>{rule.name}</h4>
                                {rule.active ? (
                                    <span className="badge badge--online">{t('alerts.active')}</span>
                                ) : (
                                    <span className="badge badge--offline">{t('alerts.disabled')}</span>
                                )}
                            </div>
                            <div className="rule-trigger mb-3">
                                IF <span className="text-secondary">{rule.trigger}</span>
                            </div>
                            <div className="flex gap-2">
                                {rule.channels.map(ch => (
                                    <span key={ch} className="badge badge--info">{ch}</span>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button className="btn btn--ghost btn--sm">{t('common.edit')}</button>
                            <button className="btn btn--ghost btn--sm text-red">{rule.active ? 'Disable' : 'Enable'}</button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    const getChannelIcon = (type) => {
        switch (type) {
            case 'telegram': return <MessageCircle size={20} />;
            case 'email': return <Mail size={20} />;
            case 'webhook': return <Webhook size={20} />;
            default: return <Send size={20} />;
        }
    }

    const renderChannels = () => (
        <div className="flex-col gap-4">
            <div className="flex justify-between items-center mb-2">
                <h3>{t('alerts.channels')}</h3>
                <button className="btn btn--secondary btn--sm">
                    <Plus size={14} /> {t('alerts.addChannel')}
                </button>
            </div>
            <div className="grid gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {notificationChannels.map(channel => (
                    <div key={channel.id} className="card channel-card">
                        <div className="channel-card__header">
                            <div className="channel-icon">
                                {getChannelIcon(channel.type)}
                            </div>
                            <div className="flex-1">
                                <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {channel.label}
                                    {channel.status === 'connected' ? (
                                        <div className="dot dot--green" title="Connected"></div>
                                    ) : (
                                        <div className="dot dot--red" title="Failed"></div>
                                    )}
                                </h4>
                                <span className="text-sm text-secondary truncate">{channel.detail}</span>
                            </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                            <button className="btn btn--secondary btn--sm flex-1">{t('alerts.test')}</button>
                            <button className="btn btn--ghost btn--sm flex-1">{t('common.edit')}</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="page-enter alerts-page">
            <div className="flex justify-between items-center mb-2">
                <h2>{t('alerts.title')}</h2>
            </div>

            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === 'history' ? 'tab-btn--active' : ''}`}
                    onClick={() => setActiveTab('history')}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Bell size={16} />
                    {t('alerts.history')}
                </button>
                <button
                    className={`tab-btn ${activeTab === 'rules' ? 'tab-btn--active' : ''}`}
                    onClick={() => setActiveTab('rules')}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <ShieldAlert size={16} />
                    {t('alerts.rules')}
                </button>
                <button
                    className={`tab-btn ${activeTab === 'channels' ? 'tab-btn--active' : ''}`}
                    onClick={() => setActiveTab('channels')}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Settings2 size={16} />
                    {t('alerts.channels')}
                </button>
            </div>

            <div className="tab-content">
                {activeTab === 'history' && renderHistory()}
                {activeTab === 'rules' && renderRules()}
                {activeTab === 'channels' && renderChannels()}
            </div>
        </div>
    );
}
