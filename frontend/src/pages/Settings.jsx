import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
    Moon, Sun, Monitor, Bell, Globe, Shield, Zap, Smartphone, 
    Activity, Layers, Palette, CheckCircle2, ChevronRight, 
    Trash2, UserPlus, Lock, AlertCircle, Key, EyeOff
} from 'lucide-react';
import { setTheme, setReduceMotion } from '../features/themeSlice';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { forgotPassword, updatePreferences, revokeSessions } from '../api/auth';
import { updateWorkspace, deleteWorkspace } from '../api/workspace';
import { fetchWorkspaces } from '../features/workspaceSlice';
import { logout } from '../features/authSlice';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import TwoFactorSetup from '../components/TwoFactorSetup';
import './Settings.css';

const Settings = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { theme, reduceMotion } = useSelector((state) => state.theme);
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const { user } = useSelector((state) => state.auth);

    const [activeTab, setActiveTab] = useState('appearance');
    const [twoFactor, setTwoFactor] = useState(true);
    const [show2FASetup, setShow2FASetup] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [workspaceName, setWorkspaceName] = useState('');
    const [revokeModalOpen, setRevokeModalOpen] = useState(false);
    const [deleteWorkspaceModalOpen, setDeleteWorkspaceModalOpen] = useState(false);

    useEffect(() => {
        if (currentWorkspace) {
            setWorkspaceName(currentWorkspace.name);
        }
    }, [currentWorkspace]);
    const [systemMetrics, setSystemMetrics] = useState({ downlink: 'N/A', cores: 'N/A', platform: 'Unknown' });

    useEffect(() => {
        const measureNetworkSpeed = async () => {
            try {
                // Create a test request to measure actual bandwidth
                const testUrl = '/api/health'; // Small endpoint
                const startTime = performance.now();
                const response = await fetch(testUrl);
                const endTime = performance.now();
                const bytes = (await response.blob()).size;
                const seconds = (endTime - startTime) / 1000;
                const mbps = (bytes * 8) / (seconds * 1000000);
                
                setSystemMetrics(prev => ({
                    ...prev,
                    downlink: `${mbps.toFixed(2)} Mbps`,
                }));
            } catch (error) {
                // Fall back to Network Information API
                const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
                setSystemMetrics(prev => ({
                    ...prev,
                    downlink: connection?.downlink ? `${connection.downlink} Mbps` : 'Unknown',
                }));
            }
        };

        // Update immediately
        measureNetworkSpeed();

        // Update every 1 second
        const interval = setInterval(measureNetworkSpeed, 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        setSystemMetrics(prev => ({
            ...prev,
            cores: navigator.hardwareConcurrency || 'N/A',
            platform: navigator.userAgentData?.platform || navigator.platform || 'System'
        }));
    }, []);
    
    const [notifications, setNotifications] = useState({
        emailAlerts: user?.preferences?.emailAlerts ?? true,
        pushNotifications: user?.preferences?.pushNotifications ?? true,
        taskUpdates: user?.preferences?.taskUpdates ?? true,
        performanceDigest: user?.preferences?.performanceDigest ?? false,
    });

    const tabs = [
        { id: 'appearance', label: 'Appearance', icon: Palette, description: 'Visual experience' },
        { id: 'notifications', label: 'Alerts', icon: Bell, description: 'Communication' },
        { id: 'workspace', label: 'Governance', icon: Shield, description: 'Workspace' },
        { id: 'security', label: 'Security', icon: Lock, description: 'Authentication' },
        { id: 'advanced', label: 'Advanced', icon: Zap, description: 'System overrides' },
    ];

    const handleThemeChange = (newTheme) => {
        dispatch(setTheme(newTheme));
        toast.success(`Theme set to ${newTheme}`);
    };

    const toggleNotification = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSaveConfiguration = async () => {
        setIsSaving(true);
        try {
            if (activeTab === 'workspace' && currentWorkspace && workspaceName !== currentWorkspace.name) {
                await updateWorkspace(currentWorkspace._id, { name: workspaceName });
                dispatch(fetchWorkspaces());
            }
            if (activeTab === 'notifications') {
                await updatePreferences(notifications);
            }
            setIsSaving(false);
            toast.success('Configuration saved successfully');
        } catch (error) {
            setIsSaving(false);
            toast.error(error.response?.data?.message || 'Failed to save configuration');
        }
    };

    const handlePasswordReset = async () => {
        try {
            await forgotPassword(user.email);
            toast.success("Password reset link sent to your email.");
        } catch (error) {
            toast.error("Failed to send reset link.");
        }
    };

    const handleDeleteWorkspace = async () => {
        try {
            await deleteWorkspace(currentWorkspace._id);
            setDeleteWorkspaceModalOpen(false);
            toast.success("Workspace destroyed successfully.");
            dispatch(fetchWorkspaces());
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Authentication Error: Unauthorised.');
        }
    };

    const handleRevokeSessions = async () => {
        try {
            await revokeSessions();
            dispatch(logout());
            window.location.href = '/login';
        } catch(e) {
            toast.error(e.response?.data?.message || 'Failed to revoke sessions');
        }
    };

    return (
        <div className="settings">
            <div className="settings__layout">
                
                {/* Sidebar Navigation */}
                <aside className="settings__sidebar">
                    <header className="settings__header">
                        <h1 className="settings__title">Settings</h1>
                        <p className="settings__subtitle">Nexus Control Center</p>
                    </header>

                    <nav className="settings__tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`settings-tab ${activeTab === tab.id ? 'settings-tab--active' : ''}`}
                            >
                                <div className="settings-tab__icon-wrap">
                                    <tab.icon size={18} />
                                </div>
                                <div className="settings-tab__info">
                                    <p className="settings-tab__label">{tab.label}</p>
                                    <p className="settings-tab__desc">{tab.description}</p>
                                </div>
                                {activeTab === tab.id && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
                            </button>
                        ))}
                    </nav>

                    {/* System Health */}
                    <div style={{ marginTop: '0', padding: '20px', backgroundColor: 'var(--color-surface-3)', borderRadius: 'var(--radius-xl)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                            <Activity size={14} color="var(--color-success)" />
                            <span style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '0.05em' }}>DIAGNOSTICS</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px' }}>
                            <span style={{ color: 'var(--color-text-muted)' }}>Network Speed</span>
                            <span style={{ color: 'var(--color-success)', fontWeight: '700' }}>{systemMetrics.downlink}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px' }}>
                            <span style={{ color: 'var(--color-text-muted)' }}>CPU Constraints</span>
                            <span style={{ fontWeight: '700' }}>{systemMetrics.cores} Threads</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                            <span style={{ color: 'var(--color-text-muted)' }}>Host Platform</span>
                            <span style={{ fontWeight: '700' }}>{systemMetrics.platform}</span>
                        </div>
                    </div>
                </aside>

                {/* Content Area */}
                <main className="settings__content">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="settings__section"
                        >
                            <header className="settings__section-header">
                                <div>
                                    <h2 className="settings__section-title">{activeTab}</h2>
                                    <p className="settings__section-desc">Manage your {activeTab} preferences and protocols.</p>
                                </div>
                                <Button variant="primary" onClick={handleSaveConfiguration} disabled={isSaving}>
                                    {isSaving ? 'Saving...' : 'Save Configuration'}
                                </Button>
                            </header>

                            {/* Appearance */}
                            {activeTab === 'appearance' && (
                                <div className="settings__appearance-wrap">
                                    <div className="theme-grid">
                                        {[
                                            { id: 'light', label: 'Clean Light', icon: Sun },
                                            { id: 'dark', label: 'Midnight', icon: Moon },
                                            { id: 'system', label: 'System', icon: Monitor },
                                        ].map((t) => (
                                            <button
                                                key={t.id}
                                                onClick={() => handleThemeChange(t.id)}
                                                className={`theme-card ${theme === t.id ? 'theme-card--active' : ''}`}
                                            >
                                                <div className="theme-card__icon"><t.icon size={24} /></div>
                                                <span className="theme-card__label">{t.label}</span>
                                                {theme === t.id && (
                                                    <div className="theme-card__check" style={{ position: 'absolute', top: '12px', right: '12px', color: 'var(--color-primary)' }}>
                                                        <CheckCircle2 size={16} />
                                                    </div>
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="notif-item">
                                        <div className="notif-item__left">
                                            <div className="notif-item__icon"><Layers size={20} /></div>
                                            <div>
                                                <h4 className="notif-item__title">Reduce Motion</h4>
                                                <p className="notif-item__desc">Disable interface animations and transitions</p>
                                            </div>
                                        </div>
                                        <button 
                                            className={`toggle-switch ${reduceMotion ? 'toggle-switch--on' : ''}`}
                                            onClick={() => dispatch(setReduceMotion(!reduceMotion))}
                                        >
                                            <div className="toggle-switch__thumb" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Notifications */}
                            {activeTab === 'notifications' && (
                                <div className="notif-list">
                                    {[
                                        { id: 'emailAlerts', label: 'Email Security Reports', desc: 'Critical access logs and security overrides', icon: Shield },
                                        { id: 'pushNotifications', label: 'Real-time Sync Alerts', desc: 'Instant desktop task synchronization alerts', icon: Smartphone },
                                        { id: 'taskUpdates', label: 'Activity Summaries', desc: 'Daily logs of task completions and mentions', icon: Activity },
                                        { id: 'performanceDigest', label: 'Weekly Performance', desc: 'Analytics on workspace efficiency and growth', icon: Zap },
                                    ].map((n) => (
                                        <div key={n.id} className="notif-item">
                                            <div className="notif-item__left">
                                                <div className="notif-item__icon"><n.icon size={20} /></div>
                                                <div>
                                                    <h4 className="notif-item__title">{n.label}</h4>
                                                    <p className="notif-item__desc">{n.desc}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => toggleNotification(n.id)}
                                                className={`toggle-switch ${notifications[n.id] ? 'toggle-switch--on' : ''}`}
                                            >
                                                <div className="toggle-switch__thumb" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Workspace */}
                            {activeTab === 'workspace' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                                    <div className="profile-card" style={{ padding: '32px', backgroundColor: 'var(--color-surface-2)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
                                            <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: '800' }}>
                                                {currentWorkspace?.name?.[0] || 'N'}
                                            </div>
                                            <div>
                                                <h3 style={{ fontSize: '20px', fontWeight: '800' }}>{currentWorkspace?.name}</h3>
                                                <Badge color="info" size="sm">Workspace ID: {currentWorkspace?._id?.slice(0, 8)}</Badge>
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                            <Input 
                                                label="Workspace Name" 
                                                value={workspaceName} 
                                                onChange={(e) => setWorkspaceName(e.target.value)} 
                                                fullWidth 
                                            />
                                            <Input 
                                                label="Domain Prefix" 
                                                value={workspaceName.toLowerCase().replace(/\s+/g, '-')} 
                                                readOnly 
                                                icon={<Globe size={14} />} 
                                                fullWidth 
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="profile-card" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-surface-2)' }}>
                                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                            <UserPlus size={24} color="var(--color-primary)" />
                                            <div>
                                                <h4 style={{ fontWeight: '700' }}>Seat Management</h4>
                                                <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Manage collaborative access for agents</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" onClick={() => navigate('/team')}>Manage Team</Button>
                                    </div>
                                </div>
                            )}

                            {/* Security */}
                            {activeTab === 'security' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                    <div className="notif-item">
                                        <div className="notif-item__left">
                                            <div className="notif-item__icon"><Lock size={20} /></div>
                                            <div>
                                                <h4 className="notif-item__title">Two-Factor Authentication</h4>
                                                <p className="notif-item__desc">Secure your account with an additional layer of protection</p>
                                            </div>
                                        </div>
                                        <button 
                                            className={`toggle-switch ${twoFactor ? 'toggle-switch--on' : ''}`}
                                            onClick={() => {
                                                if (!twoFactor) {
                                                    // Turning ON 2FA - show setup modal
                                                    setShow2FASetup(true);
                                                } else {
                                                    // Turning OFF 2FA would require password verification
                                                    // For now, just toggle
                                                    setTwoFactor(false);
                                                }
                                            }}
                                        >
                                            <div className="toggle-switch__thumb" />
                                        </button>
                                    </div>

                                    <div className="notif-item">
                                        <div className="notif-item__left">
                                            <div className="notif-item__icon"><Key size={20} /></div>
                                            <div>
                                                <h4 className="notif-item__title">Change Password</h4>
                                                <p className="notif-item__desc">Update your cryptographic credentials</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" onClick={() => navigate('/profile#security')}>Update</Button>
                                    </div>

                                    <div className="notif-item">
                                        <div className="notif-item__left">
                                            <div className="notif-item__icon"><EyeOff size={20} /></div>
                                            <div>
                                                <h4 className="notif-item__title">Active Sessions</h4>
                                                <p className="notif-item__desc">Review and revoke unauthorized access points</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" onClick={() => setRevokeModalOpen(true)}>Revoke All</Button>
                                    </div>
                                </div>
                            )}

                            {/* Advanced */}
                            {activeTab === 'advanced' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                                    <div className="profile-card" style={{ padding: '32px', border: '1px solid var(--color-danger-muted)', backgroundColor: 'var(--color-danger-light)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', color: 'var(--color-danger)' }}>
                                            <AlertCircle size={24} />
                                            <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Critical Purge Protocols</h3>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ maxWidth: '400px' }}>
                                                <h4 style={{ fontWeight: '700' }}>Terminate Workspace</h4>
                                                <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Permanently erase all historical records, projects, and assets. This is irreversible.</p>
                                            </div>
                                            <Button variant="danger" leftIcon={<Trash2 size={16} />} onClick={() => setDeleteWorkspaceModalOpen(true)}>Purge All Data</Button>
                                        </div>
                                    </div>

                                    <div className="profile-card" style={{ backgroundColor: 'var(--color-surface-2)', padding: '24px' }}>
                                        <h4 style={{ fontWeight: '700', marginBottom: '16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Activity size={14} /> Propagation Logs
                                        </h4>
                                        <div className="settings__logs-feed" style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <div>[INFO] Webhook triggers bound to workspace.</div>
                                            <div>[PERF] Database indexing routine completed.</div>
                                            <div>[SYS] Automated snapshot backed up securely.</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>

            <Modal isOpen={revokeModalOpen} onClose={() => setRevokeModalOpen(false)} title="Revoke All Sessions">
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                    Are you sure you want to revoke all active sessions? You will be logged out globally immediately and any secondary devices will lose access.
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <Button variant="ghost" onClick={() => setRevokeModalOpen(false)}>Cancel</Button>
                    <Button variant="primary" style={{ backgroundColor: 'var(--color-danger)' }} onClick={handleRevokeSessions}>Revoke</Button>
                </div>
            </Modal>

            <Modal isOpen={deleteWorkspaceModalOpen} onClose={() => setDeleteWorkspaceModalOpen(false)} title="Terminate Workspace">
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                    Are you absolutely sure you want to completely destroy this workspace? This action is permanent and will completely purge all data!
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <Button variant="ghost" onClick={() => setDeleteWorkspaceModalOpen(false)}>Cancel</Button>
                    <Button variant="primary" style={{ backgroundColor: 'var(--color-danger)' }} onClick={handleDeleteWorkspace}>Destroy Sequence</Button>
                </div>
            </Modal>

            {/* 2FA Setup Modal */}
            {show2FASetup && (
                <TwoFactorSetup 
                    onClose={() => setShow2FASetup(false)}
                    onComplete={() => {
                        setTwoFactor(true);
                        toast.success('Two-Factor Authentication enabled!');
                    }}
                />
            )}        </div>
    );
};

export default Settings;
