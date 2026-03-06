import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Router, Wifi, WifiOff, Activity, Bell,
    ChevronRight, Clock, User, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { devices, recentChanges, heatmapData } from '../data/mockData';
import './Dashboard.css';

function AnimatedNumber({ value }) {
    const [display, setDisplay] = useState(0);
    const ref = useRef(null);

    useEffect(() => {
        let start = 0;
        const duration = 800;
        const startTime = performance.now();

        function step(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.floor(eased * value));
            if (progress < 1) {
                ref.current = requestAnimationFrame(step);
            }
        }

        ref.current = requestAnimationFrame(step);
        return () => cancelAnimationFrame(ref.current);
    }, [value]);

    return <span>{display}</span>;
}

function StatCard({ icon: Icon, label, value, color, trend }) {
    return (
        <div className="stat-card">
            <div className="stat-card__icon" style={{ background: `var(--accent-${color}-subtle)`, color: `var(--accent-${color})` }}>
                <Icon size={22} />
            </div>
            <div className="stat-card__content">
                <span className="stat-card__label">{label}</span>
                <div className="stat-card__value">
                    <AnimatedNumber value={value} />
                    {trend && (
                        <span className={`stat-card__trend stat-card__trend--${trend.direction}`}>
                            {trend.direction === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            {trend.value}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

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

function ChangeTimeline({ changes, t, locale }) {
    const impactColors = {
        critical: 'red',
        medium: 'yellow',
        low: 'green',
        none: 'blue',
    };

    return (
        <div className="timeline">
            {changes.slice(0, 8).map((change, i) => (
                <div key={change.id} className="timeline__item" style={{ animationDelay: `${i * 60}ms` }}>
                    <div className="timeline__dot-wrapper">
                        <div className={`dot dot--${impactColors[change.impact]}`}></div>
                        {i < changes.length - 1 && <div className="timeline__line"></div>}
                    </div>
                    <div className="timeline__content">
                        <div className="timeline__header">
                            <span className="timeline__time">
                                <Clock size={12} />
                                <TimeAgo timestamp={change.timestamp} t={t} />
                            </span>
                            <span className={`badge badge--${change.impact === 'none' ? 'info' : change.impact}`}>
                                {change.category}
                            </span>
                        </div>
                        <div className="timeline__device">{change.deviceName}</div>
                        <div className="timeline__summary">{locale === 'id' ? change.summaryId : change.summary}</div>
                        <div className="timeline__meta">
                            <User size={12} /> {change.user}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Heatmap({ data }) {
    const maxCount = Math.max(...data.map(d => d.count));
    const weeks = [];
    for (let i = 0; i < data.length; i += 7) {
        weeks.push(data.slice(i, i + 7));
    }

    return (
        <div className="heatmap">
            {weeks.map((week, wi) => (
                <div key={wi} className="heatmap__week">
                    {week.map((day) => {
                        const intensity = maxCount > 0 ? day.count / maxCount : 0;
                        return (
                            <div
                                key={day.date}
                                className="heatmap__cell"
                                style={{
                                    backgroundColor: day.count === 0
                                        ? 'var(--bg-tertiary)'
                                        : `rgba(59, 130, 246, ${0.15 + intensity * 0.75})`,
                                }}
                                title={`${day.date}: ${day.count} changes`}
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    );
}

function DeviceStatusTable({ devicesList, t }) {
    return (
        <div className="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>{t('devices.name')}</th>
                        <th>{t('devices.ip')}</th>
                        <th>{t('devices.status')}</th>
                        <th>{t('devices.lastChange')}</th>
                    </tr>
                </thead>
                <tbody>
                    {devicesList.map((device) => (
                        <tr key={device.id}>
                            <td>
                                <Link to={`/devices/${device.id}`} className="device-link">
                                    {device.name}
                                </Link>
                            </td>
                            <td className="font-mono text-secondary">{device.ip}</td>
                            <td>
                                <span className={`badge badge--${device.status}`}>
                                    <span className={`dot dot--${device.status === 'online' ? 'green' : 'red'}`}
                                        style={{ width: 6, height: 6 }} />
                                    {t(`devices.${device.status}`)}
                                </span>
                            </td>
                            <td className="text-secondary">
                                <TimeAgo timestamp={device.lastChange} t={t} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function Dashboard() {
    const { t, locale } = useI18n();
    const onlineCount = devices.filter(d => d.status === 'online').length;
    const changesToday = recentChanges.filter(c => c.timestamp.startsWith('2026-03-05')).length;
    const activeAlerts = 2;

    return (
        <div className="page-enter dashboard">
            <h1 className="mb-6">{t('dashboard.title')}</h1>

            {/* Stat Cards */}
            <div className="dashboard__stats">
                <StatCard icon={Router} label={t('dashboard.totalDevices')} value={devices.length}
                    color="blue" trend={{ direction: 'up', value: '+2' }} />
                <StatCard icon={Wifi} label={t('dashboard.online')} value={onlineCount}
                    color="green" />
                <StatCard icon={Activity} label={t('dashboard.changesToday')} value={changesToday}
                    color="yellow" trend={{ direction: 'up', value: '+3' }} />
                <StatCard icon={Bell} label={t('dashboard.activeAlerts')} value={activeAlerts}
                    color="red" />
            </div>

            {/* Middle Row */}
            <div className="dashboard__middle">
                <div className="card dashboard__changes">
                    <div className="flex items-center justify-between mb-4">
                        <h3>{t('dashboard.recentChanges')}</h3>
                        <Link to="/changelog" className="btn btn--ghost btn--sm">
                            {t('dashboard.viewAll')} <ChevronRight size={14} />
                        </Link>
                    </div>
                    <ChangeTimeline changes={recentChanges} t={t} locale={locale} />
                </div>

                <div className="card dashboard__devices">
                    <div className="flex items-center justify-between mb-4">
                        <h3>{t('dashboard.deviceStatus')}</h3>
                        <Link to="/devices" className="btn btn--ghost btn--sm">
                            {t('dashboard.viewAll')} <ChevronRight size={14} />
                        </Link>
                    </div>
                    <DeviceStatusTable devicesList={devices} t={t} />
                </div>
            </div>

            {/* Heatmap */}
            <div className="card dashboard__heatmap">
                <h3 className="mb-4">{t('dashboard.changeHeatmap')}</h3>
                <Heatmap data={heatmapData} />
            </div>
        </div>
    );
}
