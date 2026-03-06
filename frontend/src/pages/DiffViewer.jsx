import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Columns, AlignJustify, Filter } from 'lucide-react';
import * as Diff from 'diff';
import { useI18n } from '../i18n/I18nProvider';
import { snapshots } from '../data/mockData';
import './DiffViewer.css';

function parseConfigSections(config) {
    const sections = {};
    let currentSection = 'header';
    const lines = config.split('\n');

    lines.forEach(line => {
        if (line.startsWith('/')) {
            currentSection = line.trim();
        }
        if (!sections[currentSection]) sections[currentSection] = [];
        sections[currentSection].push(line);
    });

    return sections;
}

function categorizeSection(sectionName) {
    if (sectionName.includes('firewall filter')) return { name: 'Firewall', impact: 'critical' };
    if (sectionName.includes('firewall nat')) return { name: 'NAT', impact: 'medium' };
    if (sectionName.includes('bgp') || sectionName.includes('routing')) return { name: 'BGP/Routing', impact: 'critical' };
    if (sectionName.includes('ip address')) return { name: 'IP Address', impact: 'medium' };
    if (sectionName.includes('dns')) return { name: 'DNS', impact: 'low' };
    if (sectionName.includes('queue')) return { name: 'Queue', impact: 'low' };
    if (sectionName.includes('dhcp')) return { name: 'DHCP', impact: 'medium' };
    if (sectionName.includes('identity') || sectionName.includes('system')) return { name: 'System', impact: 'low' };
    if (sectionName === 'header') return { name: 'Header', impact: 'none' };
    return { name: sectionName, impact: 'low' };
}

export default function DiffViewer() {
    const { id, snapshotA, snapshotB } = useParams();
    const { t } = useI18n();
    const [viewMode, setViewMode] = useState('side-by-side');
    const [sectionFilter, setSectionFilter] = useState('all');
    const [copied, setCopied] = useState(false);

    const snapA = snapshots.find(s => s.id === snapshotA);
    const snapB = snapshots.find(s => s.id === snapshotB);

    const diffResult = useMemo(() => {
        if (!snapA || !snapB) return null;

        const oldSections = parseConfigSections(snapA.config);
        const newSections = parseConfigSections(snapB.config);
        const allSections = new Set([...Object.keys(oldSections), ...Object.keys(newSections)]);

        const sectionDiffs = [];

        allSections.forEach(section => {
            const oldText = (oldSections[section] || []).join('\n');
            const newText = (newSections[section] || []).join('\n');

            if (oldText === newText) return;

            const changes = Diff.diffLines(oldText, newText);
            const { name, impact } = categorizeSection(section);

            let added = 0, removed = 0, modified = 0;
            changes.forEach(part => {
                if (part.added) added += part.count || 0;
                if (part.removed) removed += part.count || 0;
            });

            sectionDiffs.push({
                section,
                name,
                impact,
                changes,
                added,
                removed,
                modified: Math.min(added, removed),
                oldText: oldText.split('\n'),
                newText: newText.split('\n'),
            });
        });

        return sectionDiffs;
    }, [snapA, snapB]);

    const filteredDiffs = diffResult?.filter(d =>
        sectionFilter === 'all' || d.section === sectionFilter
    ) || [];

    const sectionOptions = diffResult?.map(d => d.section) || [];

    const summary = useMemo(() => {
        if (!diffResult) return [];
        return diffResult.map(d => ({
            category: d.name,
            added: d.added,
            removed: d.removed,
            modified: d.modified,
            impact: d.impact,
        }));
    }, [diffResult]);

    const handleCopy = () => {
        const text = filteredDiffs.map(d =>
            d.changes.map(c => {
                const prefix = c.added ? '+ ' : c.removed ? '- ' : '  ';
                return c.value.split('\n').filter(Boolean).map(l => prefix + l).join('\n');
            }).join('\n')
        ).join('\n\n');
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!snapA || !snapB) {
        return (
            <div className="page-enter">
                <Link to={`/devices/${id}`} className="btn btn--ghost">
                    <ArrowLeft size={16} /> {t('common.back')}
                </Link>
                <div className="empty-state mt-6"><h3>Snapshot not found</h3></div>
            </div>
        );
    }

    return (
        <div className="page-enter diff-page">
            {/* Header */}
            <Link to={`/devices/${id}?tab=snapshots`} className="btn btn--ghost btn--sm mb-4">
                <ArrowLeft size={16} /> {t('common.back')}
            </Link>

            <div className="diff-page__header">
                <div>
                    <h2>{t('diff.title')}</h2>
                    <p className="text-secondary text-sm mt-2">
                        {t('diff.comparing')}: <span className="font-mono">{snapshotA}</span>
                        {' ↔ '}
                        <span className="font-mono">{snapshotB}</span>
                    </p>
                </div>
                <div className="diff-page__controls">
                    {/* Section Filter */}
                    <select
                        className="select"
                        value={sectionFilter}
                        onChange={(e) => setSectionFilter(e.target.value)}
                    >
                        <option value="all">{t('diff.allSections')}</option>
                        {sectionOptions.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>

                    {/* View Mode */}
                    <div className="diff-page__view-toggle">
                        <button
                            className={`diff-page__toggle-btn ${viewMode === 'side-by-side' ? 'diff-page__toggle-btn--active' : ''}`}
                            onClick={() => setViewMode('side-by-side')}
                            title={t('diff.sideBySide')}
                        >
                            <Columns size={16} />
                        </button>
                        <button
                            className={`diff-page__toggle-btn ${viewMode === 'unified' ? 'diff-page__toggle-btn--active' : ''}`}
                            onClick={() => setViewMode('unified')}
                            title={t('diff.unified')}
                        >
                            <AlignJustify size={16} />
                        </button>
                    </div>

                    <button className="btn btn--secondary btn--sm" onClick={handleCopy}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? 'Copied!' : t('diff.copyDiff')}
                    </button>
                </div>
            </div>

            {/* Diff Sections */}
            {filteredDiffs.length === 0 ? (
                <div className="empty-state mt-6">
                    <h3>{t('diff.noChanges')}</h3>
                </div>
            ) : (
                <>
                    {filteredDiffs.map((sectionDiff, idx) => (
                        <div key={idx} className="diff-section">
                            <div className="diff-section__header">
                                <span className="diff-section__name">{sectionDiff.section}</span>
                                <div className="diff-section__stats">
                                    {sectionDiff.added > 0 && <span className="change-stat change-stat--add">+{sectionDiff.added}</span>}
                                    {sectionDiff.removed > 0 && <span className="change-stat change-stat--remove">-{sectionDiff.removed}</span>}
                                    {sectionDiff.modified > 0 && <span className="change-stat change-stat--modify">~{sectionDiff.modified}</span>}
                                </div>
                            </div>

                            <div className={`diff-content diff-content--${viewMode === 'side-by-side' ? 'split' : 'unified'}`}>
                                {viewMode === 'side-by-side' ? (
                                    <SideBySideDiff changes={sectionDiff.changes} t={t} snapA={snapshotA} snapB={snapshotB} />
                                ) : (
                                    <UnifiedDiff changes={sectionDiff.changes} />
                                )}
                            </div>
                        </div>
                    ))}

                    {/* Change Summary */}
                    <div className="card mt-6">
                        <h3 className="mb-4">{t('diff.changeSummary')}</h3>
                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>{t('diff.category')}</th>
                                        <th>{t('diff.added')}</th>
                                        <th>{t('diff.removed')}</th>
                                        <th>{t('diff.modified')}</th>
                                        <th>{t('diff.impact')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {summary.map((row, i) => (
                                        <tr key={i}>
                                            <td style={{ fontWeight: 500 }}>{row.category}</td>
                                            <td>{row.added > 0 ? <span className="change-stat change-stat--add">+{row.added}</span> : '—'}</td>
                                            <td>{row.removed > 0 ? <span className="change-stat change-stat--remove">-{row.removed}</span> : '—'}</td>
                                            <td>{row.modified > 0 ? <span className="change-stat change-stat--modify">~{row.modified}</span> : '—'}</td>
                                            <td><span className={`badge badge--${row.impact}`}>{row.impact === 'none' ? '—' : row.impact}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

function SideBySideDiff({ changes, t, snapA, snapB }) {
    let oldLineNum = 1;
    let newLineNum = 1;

    return (
        <div className="diff-split">
            <div className="diff-split__panel">
                <div className="diff-split__label">{t('diff.old')} — {snapA}</div>
                <div className="diff-split__code">
                    {changes.map((part, pi) => {
                        if (part.added) {
                            // Empty space on old side for added lines
                            return part.value.split('\n').filter(Boolean).map((_, li) => {
                                newLineNum++;
                                return (
                                    <div key={`old-empty-${pi}-${li}`} className="diff-line diff-line--empty">
                                        <span className="diff-line__num"></span>
                                        <span className="diff-line__text"></span>
                                    </div>
                                );
                            });
                        }

                        return part.value.split('\n').filter(Boolean).map((line, li) => {
                            const num = oldLineNum++;
                            return (
                                <div key={`old-${pi}-${li}`} className={`diff-line ${part.removed ? 'diff-line--removed' : ''}`}>
                                    <span className="diff-line__num">{num}</span>
                                    <span className="diff-line__text">{line}</span>
                                </div>
                            );
                        });
                    })}
                </div>
            </div>
            <div className="diff-split__panel">
                <div className="diff-split__label">{t('diff.new')} — {snapB}</div>
                <div className="diff-split__code">
                    {changes.map((part, pi) => {
                        if (part.removed) {
                            // Empty space on new side for removed lines
                            return part.value.split('\n').filter(Boolean).map((_, li) => {
                                oldLineNum; // just to keep sync, though not used
                                return (
                                    <div key={`new-empty-${pi}-${li}`} className="diff-line diff-line--empty">
                                        <span className="diff-line__num"></span>
                                        <span className="diff-line__text"></span>
                                    </div>
                                );
                            });
                        }

                        return part.value.split('\n').filter(Boolean).map((line, li) => {
                            const num = newLineNum++;
                            return (
                                <div key={`new-${pi}-${li}`} className={`diff-line ${part.added ? 'diff-line--added' : ''}`}>
                                    <span className="diff-line__num">{num}</span>
                                    <span className="diff-line__text">{line}</span>
                                </div>
                            );
                        });
                    })}
                </div>
            </div>
        </div>
    );
}

function UnifiedDiff({ changes }) {
    let lineNum = 1;

    return (
        <div className="diff-unified__code">
            {changes.map((part, pi) => (
                part.value.split('\n').filter(Boolean).map((line, li) => {
                    const num = part.removed ? '' : lineNum++;
                    const prefix = part.added ? '+' : part.removed ? '-' : ' ';
                    const cls = part.added ? 'diff-line--added' : part.removed ? 'diff-line--removed' : '';

                    return (
                        <div key={`uni-${pi}-${li}`} className={`diff-line ${cls}`}>
                            <span className="diff-line__prefix">{prefix}</span>
                            <span className="diff-line__num">{num}</span>
                            <span className="diff-line__text">{line}</span>
                        </div>
                    );
                })
            ))}
        </div>
    );
}
