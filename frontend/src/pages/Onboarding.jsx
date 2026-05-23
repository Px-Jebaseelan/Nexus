import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Briefcase, ArrowRight, Globe, Zap, Users, BarChart3 } from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { createWorkspaceAsync } from '../features/workspaceSlice';
import Button from '../components/ui/Button';
import './Onboarding.css';

const Onboarding = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', description: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) return setError('Workspace name is required');
        setLoading(true);
        try {
            const result = await dispatch(createWorkspaceAsync(form));
            if (createWorkspaceAsync.fulfilled.match(result)) {
                navigate('/dashboard');
            } else {
                setError(result.payload || 'Failed to create workspace');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="onb-layout">
            <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.6 }} 
                className="onb-container"
            >
                <header className="onb-header">
                    <div className="onb-logo-wrap">
                        <Zap className="onb-logo-icon" size={32} fill="white" />
                    </div>
                    <h1 className="onb-title">Welcome to Nexus</h1>
                    <p className="onb-subtitle">
                        Initiate your first workspace protocol to start collaborating with your team.
                    </p>
                </header>

                <div className="onb-card">
                    {error && <div className="onb-error">{error}</div>}

                    <form onSubmit={handleSubmit} className="onb-form">
                        <div className="onb-group">
                            <label className="onb-label">Workspace Name</label>
                            <div className="onb-input-wrap">
                                <Globe className="onb-input-icon" size={20} />
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                                    required
                                    placeholder="Acme Corp, Nexus Hub..."
                                    className="onb-input"
                                    maxLength={50}
                                />
                            </div>
                            {form.name && (
                                <p style={{ fontSize: '12px', marginTop: '12px', color: 'var(--color-primary)', fontWeight: '700' }}>
                                    Your domain: nexus.io/{form.name.toLowerCase().replace(/\s+/g, '-')}
                                </p>
                            )}
                        </div>

                        <div className="onb-group">
                            <label className="onb-label">Description (Optional)</label>
                            <textarea
                                value={form.description}
                                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                                placeholder="What's the main goal of this workspace?"
                                rows={4}
                                className="onb-input onb-textarea"
                            />
                        </div>

                        <Button type="submit" variant="primary" size="lg" fullWidth disabled={loading}>
                            {loading ? (
                                <><Spinner variant="button" size="sm" /> Creating protocol...</>
                            ) : (
                                <>Begin Setup <ArrowRight size={20} style={{ marginLeft: '8px' }} /></>
                            )}
                        </Button>
                    </form>
                </div>

                <div className="onb-features">
                    {[
                        { icon: <Zap size={20} />, title: 'Pro Setup', desc: 'Ready in seconds' },
                        { icon: <Users size={20} />, title: 'Team Access', desc: 'Invite agents' },
                        { icon: <BarChart3 size={20} />, title: 'Insights', desc: 'Real-time data' },
                    ].map(item => (
                        <div key={item.title} className="onb-feature-card">
                            <div className="onb-feature-icon" style={{ color: 'var(--color-primary)' }}>{item.icon}</div>
                            <div className="onb-feature-title">{item.title}</div>
                            <div className="onb-feature-desc">{item.desc}</div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default Onboarding;
