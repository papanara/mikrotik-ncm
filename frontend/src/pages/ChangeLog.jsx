import { useState, useMemo } from 'react';
import { Search, Calendar, Download, Eye, RotateCcw, Monitor, User, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/I18nProvider';
import { recentChanges, devices } from '../data/mockData';
import './ChangeLog.css';

function formatDate(dateString) {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

export default function ChangeLog() {
    const { t, locale } = useI18n();
    const [searchTerm, setSearchTerm] = useState('');
    const [deviceId, setDeviceId] = useState('all');
    const [userFilter, setUserFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [impactFilter, setImpactFilter] = useState('all');

    const users = useMemo(() => Array.from(new Set(recentChanges.map(c => c.user))), []);
    const categories = useMemo(() => Array.from(new Set(recentChanges.map(c => c.category))), []);
    const impacts = useMemo(() => Array.from(new Set(recentChanges.map(c => c.impact))), []);

    const filteredChanges = useMemo(() => {
        return recentChanges.filter(change => {
            const summaryLoc = locale === 'id' && change.summaryId ? change.summaryId : change.summary;
            const matchesSearch =
                summaryLoc.toLowerCase().includes(searchTerm.toLowerCase()) ||
                change.deviceName.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesDevice = deviceId === 'all' || change.deviceId === deviceId;
            const matchesUser = userFilter === 'all' || change.user === userFilter;
            const matchesCategory = categoryFilter === 'all' || change.category === categoryFilter;
            const matchesImpact = impactFilter === 'all' || change.impact === impactFilter;

            return matchesSearch && matchesDevice && matchesUser && matchesCategory && matchesImpact;
        });
    }, [searchTerm, deviceId, userFilter, categoryFilter, impactFilter, locale]);

    const handleExport = () => {
        alert('Exporting log data...');
    };

    return (
        <div className="page-enter changelog-page">
            <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>{t('changelog.title')}</h2>
                <button className="btn btn--secondary" onClick={handleExport}>
                    <Download size={16} />
                    {t('changelog.export')}
                </button>
            </div>

            {/* Filters */}
            <div className="changelog-filters">
                <div className="changelog-filters__grid">
                    <div className="form-group flex-1" style={{ minWidth: '250px' }}>
                        <div className="input-with-icon">
                            <Search size={16} className="text-secondary" />
                            <input
                                type="text"
                                className="input"
                                placeholder={t('changelog.search')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <select className="select" value={deviceId} onChange={(e) => setDeviceId(e.target.value)}>
                            <option value="all">{t('changelog.device')}: {t('changelog.all')}</option>
                            {devices.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <select className="select" value={userFilter} onChange={(e) => setUserFilter(e.target.value)}>
                            <option value="all">{t('changelog.user')}: {t('changelog.all')}</option>
                            {users.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <select className="select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                            <option value="all">{t('changelog.category')}: {t('changelog.all')}</option>
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <select className="select" value={impactFilter} onChange={(e) => setImpactFilter(e.target.value)}>
                            <option value="all">{t('diff.impact')}: {t('changelog.all')}</option>
                            {impacts.map(i => <option key={i} value={i}>{i.charAt(0).toUpperCase() + i.slice(1)}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {/* Timeline View */}
            <div className="timeline">
                {filteredChanges.length === 0 ? (
                    <div className="empty-state">
                        <h3>{t('changelog.noChanges')}</h3>
                    </div>
                ) : (
                    filteredChanges.map(change => (
                        <div key={change.id} className="timeline-item">
                            <div className={`timeline-dot timeline-dot--${change.impact}`}></div>
                            <div className="timeline-card">
                                <div className="timeline-card__header">
                                    <div className="timeline-card__meta">
                                        <span className="timeline-card__time">{formatDate(change.timestamp)}</span>
                                        <span className="text-secondary">•</span>
                                        <span className="timeline-card__device">
                                            <Monitor size={14} />
                                            <Link to={`/devices/${change.deviceId}`} className="hover:text-accent-blue transition-colors">
                                                {change.deviceName}
                                            </Link>
                                        </span>
                                        <span className="text-secondary">•</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <User size={14} />
                                            {change.user}
                                        </span>
                                        <span className="text-secondary">•</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Tag size={14} />
                                            {change.category}
                                        </span>
                                    </div>
                                    <span className={`badge badge--${change.impact}`}>
                                        {change.impact}
                                    </span>
                                </div>

                                <div className="timeline-card__body">
                                    <p className="timeline-card__summary">
                                        {locale === 'id' && change.summaryId ? change.summaryId : change.summary}
                                    </p>
                                </div>

                                <div className="timeline-card__footer">
                                    <div className="timeline-card__diff-stats">
                                        {change.added > 0 && <span className="stat-add">+{change.added}</span>}
                                        {change.removed > 0 && <span className="stat-remove">-{change.removed}</span>}
                                        {change.modified > 0 && <span className="stat-modify">~{change.modified}</span>}
                                        {change.added === 0 && change.removed === 0 && change.modified === 0 && (
                                            <span className="text-secondary">No lines changed</span>
                                        )}
                                    </div>

                                    <div className="timeline-card__actions">
                                        {change.snapshotOld && change.snapshotNew ? (
                                            <Link
                                                to={`/devices/${change.deviceId}/diff/${change.snapshotOld}/${change.snapshotNew}`}
                                                className="btn btn--secondary btn--sm"
                                            >
                                                <Eye size={14} />
                                                {t('changelog.viewDiff')}
                                            </Link>
                                        ) : (
                                            <button className="btn btn--secondary btn--sm" disabled>
                                                <Eye size={14} />
                                                {t('changelog.viewDiff')}
                                            </button>
                                        )}
                                        {/* Later link to Rollback page with device + snapshot as query params */}
                                        <Link to="/rollback" className="btn btn--ghost btn--sm" style={{ color: 'var(--accent-red)' }}>
                                            <RotateCcw size={14} />
                                            {t('changelog.rollback')}
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
