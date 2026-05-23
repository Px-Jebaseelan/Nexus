import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { resetPassword } from '../api/auth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import './Auth.css';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({ password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState('');
    const token = searchParams.get('token');

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirmPassword) return setError('Passwords do not match');
        setLoading(true); 
        setError('');
        try {
            await resetPassword({ token, password: form.password });
            setDone(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed. Link may have expired.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-layout">
            <div className="auth-side-brand">
                <div className="auth-brand-content">
                    <Link to="/" className="auth-brand-logo">
                        <div className="logo-glyph">N</div>
                        <span className="logo-text">Nexus</span>
                    </Link>
                    <h1 className="auth-brand-title">Secure your<br/>workspace.</h1>
                    <p className="auth-brand-desc">Choose a strong, unique password to ensure your team's data remains protected.</p>
                </div>
            </div>

            <div className="auth-side-form">
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="auth-form-container"
                >
                    <div className="auth-header">
                        <h2 className="auth-title">Set new password</h2>
                        <p className="auth-subtitle">Finalize your account recovery</p>
                    </div>

                    {done ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="auth-success-state"
                        >
                            <CheckCircle size={48} className="auth-success-icon" style={{ color: 'var(--color-success)', marginBottom: '16px' }} />
                            <h3 className="auth-title" style={{ fontSize: '24px' }}>Password updated!</h3>
                            <p className="auth-subtitle" style={{ marginBottom: '24px' }}>
                                Your password has been successfully reset. Redirecting you to sign in...
                            </p>
                            <Button variant="primary" fullWidth onClick={() => navigate('/login')}>
                                Sign in now
                            </Button>
                        </motion.div>
                    ) : (
                        <>
                            {error && (
                                <div className="auth-error">
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="auth-form">
                                <div className="password-input-group">
                                    <Input 
                                        label="New Password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="At least 6 characters"
                                        value={form.password}
                                        onChange={handleChange}
                                        icon={<Lock size={16} />}
                                        required
                                        fullWidth
                                    />
                                    <button 
                                        type="button" 
                                        className="auth-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{
                                            position: 'absolute',
                                            right: '12px',
                                            top: '38px',
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--color-text-muted)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>

                                <Input 
                                    label="Confirm New Password"
                                    name="confirmPassword"
                                    type="password"
                                    placeholder="Repeat your password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    icon={<Lock size={16} />}
                                    required
                                    fullWidth
                                />

                                <Button 
                                    variant="primary" 
                                    type="submit" 
                                    fullWidth 
                                    disabled={loading}
                                    style={{ height: '48px', fontSize: '16px', marginTop: '8px' }}
                                >
                                    {loading ? <Spinner variant="button" size="sm" /> : 'Update Password'}
                                </Button>
                            </form>
                        </>
                    )}

                    <div className="auth-footer" style={{ marginTop: '32px' }}>
                        <Link to="/login" className="auth-link">Back to sign in</Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ResetPassword;
