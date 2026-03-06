import { useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft, Download, Edit, Trash2, Server, Clock,
    HardDrive, Database, Copy, Search, Check, GitCompare
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { devices, snapshots, recentChanges } from '../data/mockData';
import './DeviceDetail.css';

const TABS = ['overview', 'liveConfig', 'snapshots', 'changes', 'logs'];

function ConfigViewer({ config }) {
    const [copied, setCopied] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const handleCopy = () => {
        navigator.clipboard.writeText(config);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const lines = config.split('\n');

    return (
        <div className="config-viewer">
            <div className="config-viewer__toolbar">
                <div className="config-viewer__search">
                    <Search size={14} />
                    <input
                        type="text"
                        placeholder="Search in config..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="btn btn--ghost btn--sm" onClick={handleCopy}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy'}
                </button>
            </div>
            <div className="config-viewer__code">
                {lines.map((line, i) => {
                    const isHighlighted = searchTerm && line.toLowerCase().includes(searchTerm.toLowerCase());
                    const isComment = line.startsWith('#');
                    const isSection = line.startsWith('/');

                    return (
                        <div
                            key={i}
                            className={`config-viewer__line ${isHighlighted ? 'config-viewer__line--highlight' : ''}`}
                        >
                            <span className="config-viewer__line-num">{i + 1}</span>
                            <span className={`config-viewer__line-text ${isComment ? 'config-viewer__line--comment' : ''} ${isSection ? 'config-viewer__line--section' : ''}`}>
                                {line || '\u00A0'}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function OverviewTab({ device, t }) {
    const info = [
        { label: t('device.routerOS'), value: device.routerOS, icon: Server },
        { label: t('device.uptime'), value: device.uptime, icon: Clock },
        { label: t('device.lastBackup'), value: new Date(device.lastBackup).toLocaleString(), icon: Download },
        { label: t('device.totalSnapshots'), value: device.totalSnapshots, icon: Database },
    ];

    return (
        <div className="overview-tab">
            <div className="overview-tab__info-grid">
                {info.map(({ label, value, icon: Icon }, i) => (
                    <div key={i} className="overview-tab__info-card">
                        <Icon size={18} className="text-secondary" />
                        <div>
                            <div className="text-sm text-secondary">{label}</div>
                            <div className="overview-tab__info-value">{value}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="overview-tab__details mt-6">
                <h3>Device Information</h3>
                <div className="overview-tab__detail-grid mt-4">
                    <div className="overview-tab__detail-row">
                        <span className="text-secondary">IP Address</span>
                        <span className="font-mono">{device.ip}</span>
                    </div>
                    <div className="overview-tab__detail-row">
                        <span className="text-secondary">Model</span>
                        <span>{device.model}</span>
                    </div>
                    <div className="overview-tab__detail-row">
                        <span className="text-secondary">Group</span>
                        <span className="badge badge--info">{device.group}</span>
                    </div>
                    <div className="overview-tab__detail-row">
                        <span className="text-secondary">API Port</span>
                        <span className="font-mono">{device.port}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SnapshotsTab({ deviceId, t }) {
    const [selected, setSelected] = useState([]);
    const deviceSnaps = snapshots.filter(s => s.deviceId === deviceId);

    const toggleSelect = (id) => {
        setSelected(prev => {
            if (prev.includes(id)) return prev.filter(s => s !== id);
            if (prev.length >= 2) return [prev[1], id];
            return [...prev, id];
        });
    };

    return (
        <div className="snapshots-tab">
            {selected.length === 2 && (
                <div className="snapshots-tab__compare-bar">
                    <span>{t('device.compare')}: {selected[0]} ↔ {selected[1]}</span>
                    <Link
                        to={`/devices/${deviceId}/diff/${selected[0]}/${selected[1]}`}
                        className="btn btn--primary btn--sm"
                    >
                        <GitCompare size={14} /> {t('device.compare')}
                    </Link>
                </div>
            )}
            {selected.length < 2 && (
                <p className="text-secondary text-sm mb-4">{t('device.selectTwo')}</p>
            )}

            <div className="snapshots-tab__list">
                {deviceSnaps.map((snap) => (
                    <div
                        key={snap.id}
                        className={`snapshot-card ${selected.includes(snap.id) ? 'snapshot-card--selected' : ''}`}
                        onClick={() => toggleSelect(snap.id)}
                    >
                        <div className="snapshot-card__checkbox">
                            {selected.includes(snap.id) && <Check size={14} />}
                        </div>
                        <div className="snapshot-card__info">
                            <div className="snapshot-card__header">
                                <span className="font-mono" style={{ fontWeight: 600 }}>{snap.id}</span>
                                <span className={`badge badge--${snap.trigger === 'syslog' ? 'warning' : 'info'}`}>
                                    {snap.trigger}
                                </span>
                            </div>
                            <div className="snapshot-card__meta text-sm text-secondary">
                                <Clock size={12} /> {new Date(snap.timestamp).toLocaleString()}
                                &nbsp;·&nbsp; {snap.user}
                                &nbsp;·&nbsp; SHA: {snap.hash}
                            </div>
                            {snap.changeCount > 0 && (
                                <div className="snapshot-card__changes">
                                    <span className="badge badge--warning">{snap.changeCount} changes</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ChangesTab({ deviceId, t, locale }) {
    const deviceChanges = recentChanges.filter(c => c.deviceId === deviceId);

    return (
        <div className="changes-tab">
            {deviceChanges.length === 0 ? (
                <div className="empty-state">
                    <p>{t('changelog.noChanges')}</p>
                </div>
            ) : (
                deviceChanges.map((change) => (
                    <div key={change.id} className="change-item">
                        <div className="change-item__header">
                            <span className={`badge badge--${change.impact}`}>{change.category}</span>
                            <span className="text-sm text-secondary">
                                {new Date(change.timestamp).toLocaleString()} · {change.user}
                            </span>
                        </div>
                        <div className="change-item__summary">
                            {locale === 'id' ? change.summaryId : change.summary}
                        </div>
                        <div className="change-item__stats">
                            {change.added > 0 && <span className="change-stat change-stat--add">+{change.added}</span>}
                            {change.removed > 0 && <span className="change-stat change-stat--remove">-{change.removed}</span>}
                            {change.modified > 0 && <span className="change-stat change-stat--modify">~{change.modified}</span>}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

export default function DeviceDetail() {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const { t, locale } = useI18n();

    const initialTab = searchParams.get('tab') || 'overview';
    const [activeTab, setActiveTab] = useState(initialTab);

    const device = devices.find(d => d.id === id);

    if (!device) {
        return (
            <div className="page-enter">
                <Link to="/devices" className="btn btn--ghost"><ArrowLeft size={16} /> {t('common.back')}</Link>
                <div className="empty-state mt-6">
                    <h3>Device not found</h3>
                </div>
            </div>
        );
    }

    const currentConfig = snapshots.find(s => s.deviceId === id)?.config || '';

    const tabLabels = {
        overview: t('device.overview'),
        liveConfig: t('device.liveConfig'),
        snapshots: t('device.snapshots'),
        changes: t('device.changes'),
        logs: t('device.logs'),
    };

    return (
        <div className="page-enter device-detail">
            {/* Header */}
            <div className="device-detail__header">
                <div className="device-detail__back">
                    <Link to="/devices" className="btn btn--ghost btn--sm">
                        <ArrowLeft size={16} /> {t('common.back')}
                    </Link>
                </div>
                <div className="device-detail__title-row">
                    <div>
                        <h1 className="device-detail__name">{device.name}</h1>
                        <span className="font-mono text-secondary">{device.ip}</span>
                    </div>
                    <div className="device-detail__header-actions">
                        <span className={`badge badge--${device.status}`}>
                            <span className={`dot dot--${device.status === 'online' ? 'green' : 'red'}`}
                                style={{ width: 6, height: 6 }} />
                            {t(`devices.${device.status}`)}
                        </span>
                        <button className="btn btn--primary btn--sm">
                            <Download size={14} /> {t('device.backupNow')}
                        </button>
                        <button className="btn btn--secondary btn--sm">
                            <Edit size={14} /> {t('device.edit')}
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="device-detail__tabs">
                {TABS.map(tab => (
                    <button
                        key={tab}
                        className={`device-detail__tab ${activeTab === tab ? 'device-detail__tab--active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tabLabels[tab]}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="device-detail__content">
                {activeTab === 'overview' && <OverviewTab device={device} t={t} />}
                {activeTab === 'liveConfig' && <ConfigViewer config={currentConfig} />}
                {activeTab === 'snapshots' && <SnapshotsTab deviceId={id} t={t} />}
                {activeTab === 'changes' && <ChangesTab deviceId={id} t={t} locale={locale} />}
                {activeTab === 'logs' && (
                    <div className="empty-state">
                        <HardDrive size={48} />
                        <h3 className="mt-4">Log Viewer</h3>
                        <p className="text-secondary mt-2">Connect a device to view real-time logs</p>
                    </div>
                )}
            </div>
        </div>
    );
}
