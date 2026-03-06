import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Server, GitCommit, Search, Check, AlertTriangle, ArrowRight, ArrowLeft } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { devices, snapshots } from '../data/mockData';
import './Rollback.css';

export default function Rollback() {
    const { t } = useI18n();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [selectedSnapshot, setSelectedSnapshot] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Step 4 state
    const [confirmText, setConfirmText] = useState('');
    const [autoBackup, setAutoBackup] = useState(true);

    const filteredDevices = devices.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.ip.includes(searchQuery)
    );

    const deviceSnapshots = selectedDevice
        ? snapshots.filter(s => s.deviceId === selectedDevice.id)
        : [];

    const handleNext = () => setStep(prev => Math.min(prev + 1, 4));
    const handlePrev = () => setStep(prev => Math.max(prev - 1, 1));

    const handleExecute = () => {
        // Mock execute rollback
        alert(`Rollback executed on ${selectedDevice.name} to snapshot ${selectedSnapshot.id}. Auto-backup: ${autoBackup}`);
        navigate('/');
    };

    const renderStepIndicators = () => {
        const steps = [
            { num: 1, label: t('rollback.step1') },
            { num: 2, label: t('rollback.step2') },
            { num: 3, label: t('rollback.step3') },
            { num: 4, label: t('rollback.step4') }
        ];

        return (
            <div className="wizard-steps">
                {steps.map((s, idx) => (
                    <div
                        key={s.num}
                        className={`wizard-step ${step === s.num ? 'wizard-step--active' : ''} ${step > s.num ? 'wizard-step--completed' : ''}`}
                    >
                        <div className="step-circle">
                            {step > s.num ? <Check size={18} /> : s.num}
                        </div>
                        <span className="step-label">{s.label}</span>
                    </div>
                ))}
            </div>
        );
    };

    const renderStep1 = () => (
        <div className="step-fade-in">
            <h3 className="mb-4">{t('rollback.step1')}</h3>
            <div className="input-with-icon relative">
                <Search size={16} className="absolute left-3 top-2.5 text-secondary" style={{ position: 'absolute', marginLeft: '12px', marginTop: '10px' }} />
                <input
                    type="text"
                    className="input"
                    placeholder={t('devices.search')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                />
            </div>

            <div className="device-grid">
                {filteredDevices.map(device => (
                    <div
                        key={device.id}
                        className={`selectable-card ${selectedDevice?.id === device.id ? 'selectable-card--active' : ''}`}
                        onClick={() => setSelectedDevice(device)}
                    >
                        <div className="flex items-center gap-3">
                            <Server className={selectedDevice?.id === device.id ? 'text-primary' : 'text-secondary'} />
                            <div>
                                <h4 style={{ margin: 0 }}>{device.name}</h4>
                                <span className="text-sm text-secondary">{device.ip}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderStep2 = () => (
        <div className="step-fade-in">
            <h3 className="mb-2">{t('rollback.step2')}</h3>
            <p className="text-secondary mb-4">Device: <strong>{selectedDevice?.name}</strong></p>

            <div className="snapshot-list">
                {deviceSnapshots.map(snap => (
                    <div
                        key={snap.id}
                        className={`selectable-card ${selectedSnapshot?.id === snap.id ? 'selectable-card--active' : ''}`}
                        onClick={() => setSelectedSnapshot(snap)}
                    >
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <GitCommit className="text-secondary" />
                                <div>
                                    <div className="font-mono text-sm">{snap.id}</div>
                                    <div className="text-sm text-secondary">
                                        {new Date(snap.timestamp).toLocaleString()}
                                    </div>
                                </div>
                            </div>
                            <div className="text-sm">
                                <strong>Tags:</strong> {snap.tags.join(', ') || 'None'}
                            </div>
                        </div>
                    </div>
                ))}
                {deviceSnapshots.length === 0 && (
                    <div className="empty-state">No snapshots available for this device.</div>
                )}
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="step-fade-in">
            <h3 className="mb-2">{t('rollback.step3')}</h3>
            <p className="text-secondary mb-4">
                Comparing current configuration of <strong>{selectedDevice?.name}</strong> against snapshot <strong>{selectedSnapshot?.id}</strong>
            </p>

            {/* Mock Diff Summary */}
            <div className="card bg-secondary mb-4">
                <div className="flex gap-4">
                    <div className="flex flex-col">
                        <span className="text-sm text-secondary">{t('rollback.linesAdd')}</span>
                        <span className="text-green font-mono font-bold">+0</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm text-secondary">{t('rollback.linesRemove')}</span>
                        <span className="text-red font-mono font-bold">-2</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm text-secondary">{t('rollback.linesModify')}</span>
                        <span className="text-yellow font-mono font-bold">~1</span>
                    </div>
                </div>
            </div>

            <div className="card font-mono text-sm" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                <div style={{ color: 'var(--text-secondary)' }}># Preview of changes that will be applied</div>
                <div style={{ color: 'var(--accent-red)' }}>- /ip firewall filter add action=drop chain=input src-address=10.0.0.0/8</div>
                <div style={{ color: 'var(--accent-red)' }}>- /ip address add address=192.168.88.1/24 interface=ether1</div>
                <div style={{ color: 'var(--accent-yellow)' }}>~ /system identity set name="{selectedDevice?.name}"</div>
                <div className="mt-4 flex justify-end">
                    <button
                        className="btn btn--secondary btn--sm"
                        onClick={() => navigate(`/devices/${selectedDevice.id}/diff/current/${selectedSnapshot.id}`)}
                    >
                        View Full Side-by-Side Diff
                    </button>
                </div>
            </div>
        </div>
    );

    const renderStep4 = () => (
        <div className="step-fade-in">
            <h3 className="mb-2 text-red flex items-center gap-2">
                <AlertTriangle size={20} />
                {t('rollback.warning')}
            </h3>
            <p className="text-secondary mb-4">
                You are about to rollback <strong>{selectedDevice?.name}</strong> to snapshot <strong>{selectedSnapshot?.id}</strong>.
                This action will immediately override the live configuration.
            </p>

            <div className="confirm-box">
                <label className="checkbox-group">
                    <input
                        type="checkbox"
                        checked={autoBackup}
                        onChange={(e) => setAutoBackup(e.target.checked)}
                    />
                    <span>{t('rollback.autoBackup')}</span>
                </label>

                <div className="mt-4 w-full">
                    <p className="text-sm mb-2">{t('rollback.confirmType')}:</p>
                    <input
                        type="text"
                        className="input type-to-confirm"
                        placeholder="ROLLBACK"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                    />
                </div>
            </div>
        </div>
    );

    return (
        <div className="page-enter rollback-page">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-red-subtle text-red rounded-lg" style={{ background: 'var(--accent-red-subtle)', color: 'var(--accent-red)', borderRadius: '8px', padding: '8px' }}>
                    <ShieldAlert size={24} />
                </div>
                <div>
                    <h2 style={{ margin: 0 }}>{t('rollback.title')}</h2>
                    <p className="text-secondary text-sm m-0">Safely restore configuration from a previous snapshot</p>
                </div>
            </div>

            <div className="step-content">
                {renderStepIndicators()}

                <div className="step-body">
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && renderStep4()}
                </div>

                <div className="wizard-controls">
                    <button
                        className="btn btn--secondary"
                        onClick={handlePrev}
                        disabled={step === 1}
                    >
                        <ArrowLeft size={16} /> {t('common.prev')}
                    </button>

                    {step < 4 ? (
                        <button
                            className="btn btn--primary"
                            onClick={handleNext}
                            disabled={
                                (step === 1 && !selectedDevice) ||
                                (step === 2 && !selectedSnapshot)
                            }
                        >
                            {t('common.next')} <ArrowRight size={16} />
                        </button>
                    ) : (
                        <button
                            className="btn btn--danger"
                            onClick={handleExecute}
                            disabled={confirmText !== 'ROLLBACK'}
                        >
                            <ShieldAlert size={16} /> {t('rollback.execute')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
