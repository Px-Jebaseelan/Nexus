import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { forgotPassword } from '../api/auth';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import './Auth.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); 
        setError('');
        try {
            await forgotPassword(email);
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset email.');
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
                    <h1 className="auth-brand-title">Don't worry,<br/>we've got you.</h1>
                    <p className="auth-brand-desc">Enter your email address and we'll send you instructions to reset your password.</p>
                </div>
            </div>

            <div className="auth-side-form">
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="auth-form-container"
                >
                    <div className="auth-header">
                        <h2 className="auth-title">Reset password</h2>
                        <p className="auth-subtitle">We'll send a link to your inbox</p>
                    </div>

                    {sent ? (
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="auth-success-state"
                        >
                            <CheckCircle size={48} className="auth-success-icon" style={{ color: 'var(--color-success)', marginBottom: '16px' }} />
                            <h3 className="auth-title" style={{ fontSize: '24px' }}>Check your mail</h3>
                            <p className="auth-subtitle" style={{ marginBottom: '24px' }}>
                                A reset link has been sent to <strong style={{ color: 'var(--color-text-primary)' }}>{email}</strong>
                            </p>
                            <Button variant="outline" fullWidth onClick={() => setSent(false)}>
                                Try another email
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
                                <Input 
                                    label="Email Address"
                                    type="email"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    icon={<Mail size={16} />}
                                    required
                                    fullWidth
                                />

                                <Button 
                                    variant="primary" 
                                    type="submit" 
                                    fullWidth 
                                    disabled={loading}
                                    style={{ height: '48px', fontSize: '16px' }}
                                >
                                    {loading ? <Spinner variant="button" size="sm" /> : 'Send Reset Instructions'}
                                </Button>
                            </form>
                        </>
                    )}

                    <div className="auth-footer" style={{ marginTop: '32px' }}>
                        <Link to="/login" className="auth-link" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <ArrowLeft size={16} /> Back to login
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default ForgotPassword;
