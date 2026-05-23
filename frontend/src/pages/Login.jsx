import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { login } from '../features/authSlice';
import { GoogleLogin } from '@react-oauth/google';
import api from '../api/axiosInstance';
import { setCredentials } from '../features/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import './Auth.css';

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); 
        setError('');
        try {
            const result = await dispatch(login(form));
            if (login.fulfilled.match(result)) {
                navigate('/dashboard');
            } else {
                setError(result.payload || 'Invalid email or password');
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const { data } = await api.post('/auth/google/token', { token: credentialResponse.credential });
            dispatch(setCredentials(data));
            navigate('/dashboard');
        } catch (err) {
            setError(err?.response?.data?.message || 'Google login failed');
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
                    <h1 className="auth-brand-title">One workspace.<br/>Every project.<br/>All teams.</h1>
                    <p className="auth-brand-desc">Join 10,000+ teams building the future on the most intuitive project governance platform.</p>
                </div>
            </div>

            <div className="auth-side-form">
                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="auth-form-container"
                >
                    <div className="auth-header">
                        <h2 className="auth-title">Welcome back</h2>
                        <p className="auth-subtitle">Sign in to your Nexus account</p>
                    </div>

                    {error && (
                        <div className="auth-error">
                            <AlertCircle size={16} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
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
                                placeholder="Enter your password"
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
                            <Link 
                                to="/forgot-password" 
                                className="auth-link" 
                                style={{ fontSize: '12px', marginTop: '4px', display: 'block', textAlign: 'right' }}
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Button 
                            variant="primary" 
                            type="submit" 
                            fullWidth 
                            disabled={loading}
                            style={{ height: '48px', fontSize: '16px' }}
                        >
                            {loading ? <Spinner variant="button" size="sm" /> : 'Sign in to Nexus'}
                        </Button>
                    </form>

                    <div className="auth-divider">
                        <span>OR CONTINUE WITH</span>
                    </div>

                    <div className="auth-google-wrap">
                        <GoogleLogin 
                            onSuccess={handleGoogleSuccess} 
                            onError={() => setError('Google sign-in failed')} 
                            useOneTap 
                            theme="outline" 
                            shape="rectangular" 
                            size="large" 
                            width="100%" 
                        />
                    </div>

                    <p className="auth-footer">
                        Don't have an account? <Link to="/signup" className="auth-link">Sign up free</Link>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
