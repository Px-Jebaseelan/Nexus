import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { signup } from '../features/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import './Auth.css';

const Signup = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (form.password !== form.confirmPassword) return setError('Passwords do not match');
        if (form.password.length < 6) return setError('Password must be at least 6 characters');
        setLoading(true);
        try {
            const result = await dispatch(signup({ name: form.name, email: form.email, password: form.password }));
            if (signup.fulfilled.match(result)) {
                navigate('/dashboard');
            } else {
                setError(result.payload || 'Registration failed');
            }
        } finally {
            setLoading(false);
        }
    };

    const strengths = [
        { label: '6+ characters', met: form.password.length >= 6 },
        { label: 'Has letter', met: /[a-zA-Z]/.test(form.password) },
        { label: 'Has number', met: /\d/.test(form.password) },
    ];

    return (
        <div className="auth-layout">
            <div className="auth-side-brand">
                <div className="auth-brand-content">
                    <Link to="/" className="auth-brand-logo">
                        <div className="logo-glyph">N</div>
                        <span className="logo-text">Nexus</span>
                    </Link>
                    <h1 className="auth-brand-title">Start building<br/>better, together.</h1>
                    <p className="auth-brand-desc">Create your account and experience the next generation of collaborative project management.</p>
                </div>
            </div>

            <div className="auth-side-form">
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="auth-form-container"
                >
                    <div className="auth-header">
                        <h2 className="auth-title">Create account</h2>
                        <p className="auth-subtitle">14-day free trial • No credit card required</p>
                    </div>

                    {error && (
                        <div className="auth-error">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <Input 
                            label="Full Name"
                            name="name"
                            placeholder="John Doe"
                            value={form.name}
                            onChange={handleChange}
                            icon={<User size={16} />}
                            required
                            fullWidth
                        />

                        <Input 
                            label="Email Address"
                            name="email"
                            type="email"
                            placeholder="name@company.com"
                            value={form.email}
                            onChange={handleChange}
                            icon={<Mail size={16} />}
                            required
                            fullWidth
                        />

                        <div className="password-input-group">
                            <Input 
                                label="Password"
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

                            {form.password && (
                                <div className="auth-strength" style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                    {strengths.map(s => (
                                        <div key={s.label} style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '4px', 
                                            fontSize: '11px',
                                            fontWeight: '600',
                                            color: s.met ? 'var(--color-success)' : 'var(--color-text-muted)'
                                        }}>
                                            <Check size={10} strokeWidth={3} /> {s.label}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <Input 
                            label="Confirm Password"
                            name="confirmPassword"
                            type="password"
                            placeholder="Repeat password"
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
                            {loading ? <Spinner variant="button" size="sm" /> : 'Create Nexus account'}
                        </Button>
                    </form>

                    <p className="auth-footer" style={{ marginTop: '24px' }}>
                        By signing up, you agree to our <Link to="/terms" className="auth-link">Terms</Link> and <Link to="/privacy" className="auth-link">Privacy Policy</Link>
                    </p>

                    <p className="auth-footer">
                        Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Signup;
