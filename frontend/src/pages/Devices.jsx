import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus, Search, Download, Trash2, Eye, History,
    MoreVertical, Filter
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { devices } from '../data/mockData';
import './Devices.css';

function TimeAgo({ timestamp, t }) {
    const now = new Date('2026-03-05T19:35:00+08:00');
    const then = new Date(timestamp);
    const diffMs = now - then;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return t('common.now');
    if (diffMin < 60) return `${diffMin} ${t('common.minutes')} ${t('common.ago')}`;
    if (diffHours < 24) return `${diffHours} ${t('common.hours')} ${t('common.ago')}`;
    return `${diffDays} ${t('common.days')} ${t('common.ago')}`;
}

export default function Devices() {
    const { t } = useI18n();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const filtered = devices.filter((d) => {
        const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
            d.ip.includes(search) || d.model.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || d.status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <div className="page-enter devices-page">
            <div className="flex items-center justify-between mb-6">
                <h1>{t('devices.title')}</h1>
                <button className="btn btn--primary" id="add-device-btn">
                    <Plus size={16} /> {t('devices.addDevice')}
                </button>
            </div>

            {/* Filters */}
            <div className="devices-page__filters mb-4">
                <div className="devices-page__search">
                    <Search size={16} className="devices-page__search-icon" />
                    <input
                        type="text"
                        className="input devices-page__search-input"
                        placeholder={t('devices.search')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">{t('changelog.all')}</option>
                    <option value="online">{t('devices.online')}</option>
                    <option value="offline">{t('devices.offline')}</option>
                </select>
            </div>

            {/* Table */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <Filter size={48} />
                    <h3>{t('devices.noDevices')}</h3>
                    <p className="text-secondary mt-2">{t('devices.addFirst')}</p>
                </div>
            ) : (
                <div className="card card--flat">
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>{t('devices.name')}</th>
                                    <th>{t('devices.ip')}</th>
                                    <th>{t('devices.model')}</th>
                                    <th>{t('devices.status')}</th>
                                    <th>{t('devices.lastChange')}</th>
                                    <th style={{ textAlign: 'right' }}>{t('devices.actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((device, i) => (
                                    <tr key={device.id} style={{ animationDelay: `${i * 40}ms` }}>
                                        <td>
                                            <Link to={`/devices/${device.id}`} className="device-link">
                                                <div className="devices-page__name">
                                                    <span className="devices-page__name-text">{device.name}</span>
                                                    <span className="devices-page__group">{device.group}</span>
                                                </div>
                                            </Link>
                                        </td>
                                        <td className="font-mono text-secondary">{device.ip}</td>
                                        <td className="text-secondary">{device.model}</td>
                                        <td>
                                            <span className={`badge badge--${device.status}`}>
                                                <span className={`dot dot--${device.status === 'online' ? 'green' : 'red'}`}
                                                    style={{ width: 6, height: 6 }} />
                                                {t(`devices.${device.status}`)}
                                            </span>
                                        </td>
                                        <td className="text-secondary text-sm">
                                            <TimeAgo timestamp={device.lastChange} t={t} />
                                        </td>
                                        <td>
                                            <div className="devices-page__actions">
                                                <button className="btn btn--ghost btn--sm" title={t('devices.backupNow')}>
                                                    <Download size={14} />
                                                </button>
                                                <Link to={`/devices/${device.id}`} className="btn btn--ghost btn--sm" title={t('devices.viewConfig')}>
                                                    <Eye size={14} />
                                                </Link>
                                                <Link to={`/devices/${device.id}?tab=snapshots`} className="btn btn--ghost btn--sm" title={t('devices.viewHistory')}>
                                                    <History size={14} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
