import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
    ArrowRight, Play, Check, Bell, Shield,
    Layout, Users, BarChart2, Calendar, Briefcase, Zap, Star, Menu, X,
    ChevronDown, LogOut, Settings, User, CreditCard,
    LayoutGrid, PieChart, Clock, Sparkles, MessageCircle, Github, Twitter, Linkedin, Youtube,
    ExternalLink, Search, Activity, MousePointer2, Smartphone, Globe, Share2, Layers, Cpu,
    Rocket, Hexagon, Moon, Sun
} from 'lucide-react';
import { logoutAsync } from '../features/authSlice';
import { toggleTheme } from '../features/themeSlice';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import TestimonialsSection from '../components/TestimonialsSection';
import PricingSection from '../components/PricingSection';
import FAQSection from '../components/FAQSection';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';
import SectionDivider from '../components/SectionDivider';
import ConfirmLogoutModal from '../components/ConfirmLogoutModal';
import './Landing.css';

// ── BENTO MOCKUP COMPONENTS ──

const ChatMockup = () => {
    return (
        <div className="bento-mockup bento-collab-mockup" style={{ padding: '24px' }}>
            <div className="mockup-header-row" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
                <div className="online-badge-pulsing" style={{ animation: 'pulse 2s ease-in-out infinite' }}>
                    <span className="online-dot" />
                    4 online
                </div>
            </div>
            <div className="mockup-chat-list" style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1, gap: '16px' }}>
                {[
                    { name: "Sarah", text: "Ready for the sprint?" },
                    { name: "Marcus", text: "Latest update is live! 🚀" },
                    { name: "Sarah", text: "Figma files are attached." },
                    { name: "You", text: "Checking them now." }
                ].map((m, i) => (
                    <div 
                        key={i}
                        className="mockup-chat-item"
                        style={{ 
                            opacity: 0, 
                            animation: `slideInMsg 0.4s ease forwards`,
                            animationDelay: `${0.3 + (i * 0.9)}s`,
                            alignSelf: m.name === 'You' ? 'flex-end' : 'flex-start',
                            flexDirection: m.name === 'You' ? 'row-reverse' : 'row'
                        }}
                    >
                        <div className={`mockup-avatar-mini ${m.name === 'You' ? 'you' : ''}`} />
                        <div className="mockup-chat-content" style={{ alignItems: m.name === 'You' ? 'flex-end' : 'flex-start' }}>
                            <p className="mockup-chat-text" style={{ background: m.name === 'You' ? 'var(--color-primary)' : 'var(--color-surface-3)', color: m.name === 'You' ? 'white' : 'var(--color-text-primary)' }}>
                                {m.text}
                            </p>
                        </div>
                    </div>
                ))}
                
                <div className="mockup-chat-input-sim">
                    Type a message...
                    <div className="send-icon"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></div>
                </div>
            </div>
        </div>
    );
};

const KanbanMockup = () => (
    <div className="bento-mockup bento-kanban-mockup" style={{ padding: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', height: '100%' }}>
            {['Todo', 'Prog', 'Done'].map(col => (
                <div key={col} style={{ background: 'var(--color-surface-2)', borderRadius: '6px', padding: '8px', border: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                        <div className={`kanban-col-dot ${col}`} />
                        <span className="kanban-col-label">{col}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div className="kanban-card-mini" style={{ height: '32px' }}>
                            <div className="mini-line" />
                        </div>
                        <div className="kanban-card-mini" style={{ height: '32px', opacity: 0.8 }}>
                            <div className="mini-line" style={{ width: '50%' }} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const AnalyticsMockup = () => (
    <div className="bento-mockup bento-analytics-mockup">
        <div className="analytics-bars">
            {[40, 70, 50, 90, 60].map((h, i) => (
                <div 
                    key={i}
                    className={`analytics-bar ${h === 90 ? 'active' : ''}`}
                    style={{ 
                        height: `${h}%`,
                        transform: 'scaleY(0)',
                        transformOrigin: 'bottom',
                        animation: 'growBar 0.8s ease-out forwards',
                        animationDelay: `${i * 0.1}s`,
                        background: h === 90 ? 'var(--color-primary)' : 'var(--color-surface-3)'
                    }}
                >
                    <div className="stat-tooltip" style={{ opacity: h === 90 ? 1 : undefined }}>+{h}%</div>
                </div>
            ))}
        </div>
    </div>
);

const TimelineMockup = () => (
    <div className="bento-mockup bento-curve-mockup" style={{ display: 'flex', alignItems: 'flex-end', height: '100%', padding: '0 16px' }}>
        <div style={{ position: 'relative', width: '100%', height: '100px' }}>
            <svg width="100%" height="100%" viewBox="0 0 400 100" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
                <defs>
                    <linearGradient id="curve-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.3"></stop>
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0"></stop>
                    </linearGradient>
                </defs>
                <path d="M0,90 Q80,90 150,40 T300,20 T400,10 L400,100 L0,100 Z" fill="url(#curve-grad)" />
                <path className="curve-path" d="M0,90 Q80,90 150,40 T300,20 T400,10" fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            {[
                { x: '0%', y: '90%', v: 'Sprint 1: 20 pts' },
                { x: '37.5%', y: '40%', v: 'Sprint 2: 45 pts' },
                { x: '75%', y: '20%', v: 'Sprint 3: 72 pts' },
                { x: '100%', y: '10%', v: 'Target Met' }
            ].map((pt, i) => (
                <div key={i} className="curve-node-wrapper" style={{ left: pt.x, top: pt.y }}>
                    <div className="curve-node" />
                    <div className="curve-tooltip">{pt.v}</div>
                </div>
            ))}
        </div>
    </div>
);

const AIInsightsMockup = () => (
    <div className="bento-mockup bento-ai-mockup">
        <div className="ai-glow-bg" />
        <div className="ai-bubble">
            <span className="ai-bot-icon">🤖</span>
            <p className="ai-text">
                Suggested: Move sprint deadline by 2 days based on velocity
            </p>
            <div className="ai-typing-dots">
                <span className="ai-dot" style={{ animation: 'dotBounce 1.2s ease-in-out infinite', animationDelay: '0s' }} />
                <span className="ai-dot" style={{ animation: 'dotBounce 1.2s ease-in-out infinite', animationDelay: '0.2s' }} />
                <span className="ai-dot" style={{ animation: 'dotBounce 1.2s ease-in-out infinite', animationDelay: '0.4s' }} />
            </div>
        </div>
    </div>
);

const IntegrationsMockup = () => (
    <div className="bento-mockup bento-integrations-mockup" style={{ padding: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 40px)', gap: '12px', justifyContent: 'center' }}>
            {/* GitHub */}
            <div className="integration-svg-wrapper">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--color-text-primary)"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.161 22 16.418 22 12c0-5.523-4.477-10-10-10z"/></svg>
            </div>
            {/* Slack */}
            <div className="integration-svg-wrapper">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M9.879 5.864a2.415 2.415 0 1 0 0-4.829 2.415 2.415 0 0 0 0 4.829z" fill="#E01E5A"/><path d="M11.085 11.898H6.257a2.415 2.415 0 0 1 0-4.829h4.828a2.415 2.415 0 0 1 0 4.829z" fill="#E01E5A"/><path d="M18.136 9.879a2.415 2.415 0 1 0 4.829 0 2.415 2.415 0 0 0-4.829 0z" fill="#36C5F0"/><path d="M12.102 11.085V6.257a2.415 2.415 0 0 1 4.829 0v4.828a2.415 2.415 0 0 1-4.829 0z" fill="#36C5F0"/><path d="M14.121 18.136a2.415 2.415 0 1 0 0 4.829 2.415 2.415 0 0 0 0-4.829z" fill="#2EB67D"/><path d="M12.915 12.102h4.828a2.415 2.415 0 0 1 0 4.829h-4.828a2.415 2.415 0 0 1 0-4.829z" fill="#2EB67D"/><path d="M5.864 14.121a2.415 2.415 0 1 0-4.829 0 2.415 2.415 0 0 0 4.829 0z" fill="#ECB22E"/><path d="M11.898 12.915v4.828a2.415 2.415 0 0 1-4.829 0v-4.828a2.415 2.415 0 0 1 4.829 0z" fill="#ECB22E"/></svg>
            </div>
            {/* Figma */}
            <div className="integration-svg-wrapper">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12.001 11.968c1.644 0 2.977-1.341 2.977-2.996C14.978 7.316 13.645 5.975 12.001 5.975h-2.977v5.993h2.977z" fill="#F24E1E"/><path d="M9.024 11.968h2.977V5.975H9.024v5.993z" fill="#1ABCFE"/><path d="M9.024 17.962v6.002C7.38 23.964 6.047 22.623 6.047 20.967c0-1.656 1.333-2.997 2.977-2.997l.012-.008z" fill="#0ACF83"/><path d="M12.001 11.968H9.024v5.993h2.977c1.644 0 2.977-1.341 2.977-2.996 0-1.655-1.333-2.997-2.977-2.997z" fill="#A259FF"/><path d="M9.024 11.968c0-1.655 1.333-2.996 2.977-2.996s2.977 1.341 2.977 2.996-1.333 2.997-2.977 2.997-2.977-1.342-2.977-2.997z" fill="#FF7262"/></svg>
            </div>
            {/* Jira */}
            <div className="integration-svg-wrapper">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M22.955 12.025L11.91 1.092l-.004.004L9.839 3.14l8.973 8.889h.001a.349.349 0 0 1 .1.246.345.345 0 0 1-.1.246h-.001L9.839 21.411l2.066 2.049.004.004 11.046-10.957A.678.678 0 0 0 23 12.025a.678.678 0 0 0-.045-.482z" fill="#0052CC"/><path d="M15.962 12.025l-7.733-7.669-.004.004L6.158 6.406l5.659 5.611h.001a.349.349 0 0 1 .1.246.345.345 0 0 1-.1.246h-.001l-5.659 5.611 2.067 2.046.004.004 7.733-7.669A.678.678 0 0 0 16 12.025a.678.678 0 0 0-.038-.482z" fill="#2684FF"/><path d="M8.97 12.025L4.417 7.518l-.004.004L2.346 9.568l2.58 2.557h.001a.349.349 0 0 1 .1.246.345.345 0 0 1-.1.246h-.001l-2.58 2.557 2.067 2.046.004.004 4.553-4.507A.678.678 0 0 0 9 12.025a.678.678 0 0 0-.03-.482z" fill="#0065FF"/></svg>
            </div>
            {/* Notion */}
            <div className="integration-svg-wrapper">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--color-text-primary)"><path d="M4.686 4.79v1.077c1.39 0 2.228.675 2.228 2.063v7.35c0 1.258-.87 1.954-2.113 1.954v1.076h4.524v-1.076c-1.378 0-2.316-.62-2.316-1.554V9.822l4.896 6.079v-9.53c0-1.259.954-2.025 2.238-2.025v-1.077h-4.321v1.077c1.32.051 2.226.793 2.226 2.003v6.077L7.4 6.772C7.037 6.324 6.642 5.867 5.926 5.867h-.739V4.79H4.686z"/></svg>
            </div>
            {/* Linear */}
            <div className="integration-svg-wrapper">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="url(#linear_grad)"/><path d="M12 4A8 8 0 1020 12h-2A6 6 0 116 12H4z" fill="#FFF"/><defs><linearGradient id="linear_grad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse"><stop stopColor="#6C5CE7"/><stop offset="1" stopColor="#5E22C8"/></linearGradient></defs></svg>
            </div>
        </div>
    </div>
);

const Landing = () => {
    const [scrolled, setScrolled] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [activeSection, setActiveSection] = useState('features');
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [neuralVisible, setNeuralVisible] = useState(false);
    const [neuralProgress, setNeuralProgress] = useState(0);
    const [headerTextIndex, setHeaderTextIndex] = useState(0);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, user, loading } = useSelector(state => state.auth);
    const { theme } = useSelector(state => state.theme);
    const { scrollYProgress } = useScroll();
    const scale = useTransform(scrollYProgress, [0, 0.1], [1, 0.98]);

    const headerTexts = ["actually wants to use", "will never stop using", "ships faster with"];

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 80);
        window.addEventListener('scroll', handleScroll);
        
        const textInterval = setInterval(() => {
            setHeaderTextIndex((prev) => (prev + 1) % headerTexts.length);
        }, 3000);

        // Scroll Spy Logic
        const observerOptions = {
            root: null,
            rootMargin: '-25% 0px -25% 0px',
            threshold: 0
        };

        const observerCallback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                    if (entry.target.id === 'comparison') {
                        entry.target.querySelector('.comparison-inner')?.classList.add('comparison-visible');
                    }
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);
        const sections = ['features', 'how-it-works', 'pricing', 'testimonials', 'comparison'];
        sections.forEach(id => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            clearInterval(textInterval);
            observer.disconnect();
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (showUserMenu && !e.target.closest('.landing-user-wrapper')) {
                setShowUserMenu(false);
            }
        };

        if (showUserMenu) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showUserMenu]);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setNeuralVisible(true);
            observer.unobserve(entry.target);
            }
        }, { threshold: 0.2 });
        const el = document.getElementById('how-it-works');
        if (el) observer.observe(el);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (neuralVisible) {
            const timer = setTimeout(() => {
                let start = 0;
                const end = 87;
                const duration = 1500;
                const startTime = performance.now();
                const animate = (time) => {
                    const elapsed = time - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    setNeuralProgress(Math.floor(progress * end));
                    if (progress < 1) requestAnimationFrame(animate);
                };
                requestAnimationFrame(animate);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, [neuralVisible]);

    const handleLogout = async () => {
        await dispatch(logoutAsync());
        setShowUserMenu(false);
        navigate('/');
    };



    const sectionVariants = {
        hidden: { opacity: 0, y: 40 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };



    const handleNavClick = (e, targetId) => {
        e.preventDefault();
        const element = document.getElementById(targetId);
        if (element) {
            const offset = 80; // Navbar height offset
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth"
            });
            
            // For mobile menu if needed
            setShowUserMenu(false);
        }
    };

    return (
        <div className="landing-page">
            {/* NAVBAR */}
            <nav className={`landing-nav ${scrolled ? 'landing-nav--scrolled' : ''}`}>
                <div className="landing-nav-inner">
                    <div className="landing-logo" onClick={() => navigate("/")}>
                        <div className="logo-glyph">N</div>
                        <span className="logo-text">Nexus</span>
                    </div>

                    <div className="landing-nav-links">
                        <a href="#features" onClick={(e) => handleNavClick(e, 'features')} className={`nav-link ${activeSection === 'features' ? 'active' : ''}`}>Features</a>
                        <a href="#how-it-works" onClick={(e) => handleNavClick(e, 'how-it-works')} className={`nav-link ${activeSection === 'how-it-works' ? 'active' : ''}`}>How it works</a>
                        <a href="#pricing" onClick={(e) => handleNavClick(e, 'pricing')} className={`nav-link ${activeSection === 'pricing' ? 'active' : ''}`}>Pricing</a>
                        <a href="#testimonials" onClick={(e) => handleNavClick(e, 'testimonials')} className={`nav-link ${activeSection === 'testimonials' ? 'active' : ''}`}>Testimonials</a>
                    </div>

                    <div className="landing-nav-actions">
                        <button 
                            onClick={() => dispatch(toggleTheme())} 
                            className="theme-toggle-btn"
                            title="Toggle Theme"
                        >
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>

                        <div className="beta-status">
                            <span className="beta-dot pulse-badge" />
                            <span className="beta-text">Now in Beta</span>
                        </div>

                        <AnimatePresence mode="wait">
                            {loading ? (
                                <div key="loader" className="nav-action-loader--sim" />
                            ) : isAuthenticated ? (
                                <motion.div 
                                    key="authed"
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="landing-user-wrapper"
                                >
                                    <Link to="/dashboard" className="nav-dashboard-link">
                                        Go to Dashboard
                                    </Link>
                                    <div className="landing-auth-divider" />
                                    <button 
                                        onClick={() => setShowUserMenu(!showUserMenu)} 
                                        className={`landing-user-trigger ${showUserMenu ? 'active' : ''}`}
                                    >
                                        <Avatar name={user?.name} size="sm" src={user?.avatar} />
                                        <ChevronDown size={14} className={`trigger-chevron ${showUserMenu ? 'rotated' : ''}`} />
                                    </button>

                                    <AnimatePresence>
                                        {showUserMenu && (
                                            <motion.div 
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                className="landing-user-dropdown"
                                            >
                                                <div className="dropdown-header">
                                                    <Avatar name={user?.name} size="md" src={user?.avatar} />
                                                    <div className="header-meta">
                                                        <p className="user-name">{user?.name}</p>
                                                        <p className="user-email">{user?.email}</p>
                                                        <Badge color="primary" size="sm" variant="status">PRO MEMBER</Badge>
                                                    </div>
                                                </div>
                                                <div className="dropdown-links">
                                                    <button onClick={() => { navigate('/dashboard'); setShowUserMenu(false); }} className="dropdown-link">
                                                        <Layout size={16} /> Dashboard
                                                    </button>
                                                    <button onClick={() => { navigate('/settings'); setShowUserMenu(false); }} className="dropdown-link">
                                                        <Settings size={16} /> Settings
                                                    </button>
                                                    <div className="dropdown-divider" />
                                                    <button onClick={() => setShowLogoutModal(true)} className="dropdown-link danger">
                                                        <LogOut size={16} /> Sign Out
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ) : (
                                <div key="anon" className="landing-nav-actions-anon">
                                    <Link to="/login" className="nav-link-text">Login</Link>
                                    <button onClick={() => navigate("/signup")} className="nav-cta-btn primary-btn">Start Free</button>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </nav>

            {/* HERO SECTION */}
            <section className="hero-section dot-grid">
                <div className="cursor-glow" /> {/* Mouse tracking glow placeholder */}
                
                <div className="hero-content">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        className="hero-pill-badge"
                    >
                        <span className="hero-pill-dot" />
                        Built for high-performance teams
                    </motion.div>

                    <h1 className="hero-title">
                        The project workspace <br className="desktop-only" /> for your team <br />
                        <span className="text-swap-container">
                            <AnimatePresence mode="wait">
                                <motion.span 
                                    key={headerTexts[headerTextIndex]}
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: -20, opacity: 0 }}
                                    className="highlight-orange"
                                >
                                    {headerTexts[headerTextIndex]}
                                </motion.span>
                            </AnimatePresence>
                        </span>
                    </h1>

                    <p className="hero-subtitle">
                        Experience the most intuitive way to ship projects. Blazing fast, AI-augmented, and designed for the modern engineer.
                    </p>

                    <div className="hero-actions">
                        <Button variant="primary" size="lg" onClick={() => navigate("/signup")}>Get Started Free</Button>
                        <Button variant="outline" size="lg" leftIcon={<Play size={18} />} onClick={() => toast('Demo video coming soon!')}>Watch Demo</Button>
                    </div>

                    <div className="hero-social-proof">
                        <span className="proof-label">Trusted by 2,400+ teams</span>
                        <div className="proof-logos-grayscale">
                            <span>VORTEX</span> <span>NEXA</span> <span>QUANTUM</span> <span>APEX</span> <span>LOGOS</span>
                        </div>
                    </div>

                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
                        className="hero-stats-row"
                    >
                        <div className="stat-pill"><strong>14k</strong> tasks completed today</div>
                        <div className="stat-pill"><strong>98%</strong> team satisfaction</div>
                        <div className="stat-pill"><strong>3x</strong> faster delivery</div>
                    </motion.div>
                </div>

                <div className="hero-visual">
                    <div className="kanban-mockup-main">
                        {/* Live Indicator */}
                        <div className="live-indicator">
                            <span className="live-dot pulse-badge" />
                            LIVE PREVIEW
                        </div>

                        {/* Floating Task Completed Pill */}
                        <motion.div 
                            className="task-completed-pill"
                            animate={{ 
                                opacity: [0, 1, 1, 0],
                                y: [10, 0, 0, -10],
                                scale: [0.9, 1, 1, 0.9]
                            }}
                            transition={{ duration: 3, repeat: Infinity, repeatDelay: 9, delay: 8 }}
                        >
                            <Bell size={14} className="text-orange" />
                            📢 Task completed!
                        </motion.div>

                        {/* Activity Ticker */}
                        <div className="activity-ticker">
                            <motion.span
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                Marcus updated Design System
                            </motion.span>
                        </div>

                        {/* +3 Members Joined Toast */}
                        <motion.div 
                            className="floating-mockup-badge"
                            animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -5] }}
                            transition={{ duration: 4, repeat: Infinity, repeatDelay: 8, delay: 1 }}
                        >
                            +3 team members joined
                        </motion.div>

                        <div className="kanban-cols">
                            {/* Column: To Do */}
                            <div className="kanban-col">
                                <span className="col-title">To Do</span>
                                <div className="kanban-card opacity-50">
                                    <div className="card-line short" />
                                </div>
                                <div className="kanban-card opacity-30">
                                    <div className="card-line long" />
                                </div>
                            </div>

                            {/* Column: In Progress */}
                            <div className="kanban-col">
                                <span className="col-title">In Progress</span>
                                <div className="kanban-card opacity-50">
                                    <div className="card-line long" />
                                </div>
                            </div>

                            {/* Column: Done */}
                            <div className="kanban-col">
                                <span className="col-title">Done</span>
                                <div className="kanban-card opacity-30">
                                    <div className="card-line" />
                                </div>
                            </div>

                            {/* ── THE ANIMATED LOOPING CARD ── */}
                            <motion.div 
                                className="kanban-card active-animated"
                                initial={{ x: 16, y: 300, opacity: 0 }}
                                animate={{ 
                                    x: [16, 16, 196, 196, 376, 376],
                                    y: [300, 48, 48, 48, 48, 48],
                                    opacity: [0, 1, 1, 1, 1, 0],
                                    scale: [0.8, 1, 1, 1, 1, 0.9]
                                }}
                                transition={{ 
                                    duration: 12, 
                                    repeat: Infinity,
                                    times: [0, 0.08, 0.2, 0.5, 0.65, 0.95],
                                    ease: "easeInOut"
                                }}
                                style={{ position: 'absolute', width: '160px' }}
                            >
                                <div className="task-badge-row">
                                    <span className="task-label-mock">Brand Refresh</span>
                                    <motion.div 
                                        className="check-container"
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ 
                                            scale: [0, 0, 1, 1, 1, 0], 
                                            opacity: [0, 0, 1, 1, 1, 0] 
                                        }}
                                        transition={{ duration: 12, repeat: Infinity, times: [0, 0.65, 0.7, 0.9, 0.95, 1] }}
                                    >
                                        <Check size={10} />
                                    </motion.div>
                                </div>

                                <div className="task-progress-container">
                                    <motion.div 
                                        className="task-progress-fill"
                                        initial={{ width: "20%" }}
                                        animate={{ width: ["20%", "20%", "20%", "100%", "100%", "100%"] }}
                                        transition={{ duration: 12, repeat: Infinity, times: [0, 0.2, 0.3, 0.5, 0.9, 1] }}
                                    />
                                </div>

                                <div className="task-avatar-stack">
                                    <motion.div 
                                        className="mini-avatar-mock bg-orange" 
                                        animate={{ opacity: [0, 0, 1, 1, 1, 0], scale: [0, 0, 1, 1, 1, 0] }}
                                        transition={{ duration: 12, repeat: Infinity, times: [0, 0.35, 0.4, 0.9, 0.95, 1] }}
                                    />
                                    <motion.div 
                                        className="mini-avatar-mock bg-teal" 
                                        animate={{ opacity: [0, 0, 1, 1, 1, 0], scale: [0, 0, 1, 1, 1, 0] }}
                                        transition={{ duration: 12, repeat: Infinity, times: [0, 0.42, 0.47, 0.9, 0.95, 1] }}
                                    />
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* LOGO STRIP (NEW) */}
            <section className="logo-strip-section">
                <span className="strip-label">TRUSTED BY TEAMS AT</span>
                
                <div className="marquee-wrapper">
                    {/* TOP ROW: SCROLLS LEFT */}
                    <div className="marquee-container marquee--left">
                        <div className="marquee-content">
                            {[
                                { name: "Stripe", slug: "stripe" },
                                { name: "Linear", slug: "linear" },
                                { name: "Figma", slug: "figma" },
                                { name: "Loom", slug: "loom" },
                                { name: "Intercom", slug: "intercom" },
                                { name: "Asana", slug: "asana" }
                            ].map((company, i) => (
                                <div key={`top-${i}`} className="logo-pill">
                                    <div className="pill-icon-wrapper">
                                        <img 
                                            src={`https://cdn.simpleicons.org/${company.slug}`} 
                                            alt={company.name} 
                                            className="pill-logo"
                                        />
                                    </div>
                                    <span className="pill-name">{company.name}</span>
                                </div>
                            ))}
                            {/* Duplicates for infinite loop (Set 2) */}
                            {[
                                { name: "Stripe", slug: "stripe" },
                                { name: "Linear", slug: "linear" },
                                { name: "Figma", slug: "figma" },
                                { name: "Loom", slug: "loom" },
                                { name: "Intercom", slug: "intercom" },
                                { name: "Asana", slug: "asana" }
                            ].map((company, i) => (
                                <div key={`top-dup1-${i}`} className="logo-pill">
                                    <div className="pill-icon-wrapper">
                                        <img 
                                            src={`https://cdn.simpleicons.org/${company.slug}`} 
                                            alt={company.name} 
                                            className="pill-logo"
                                        />
                                    </div>
                                    <span className="pill-name">{company.name}</span>
                                </div>
                            ))}
                            {/* Duplicates for infinite loop (Set 3) */}
                            {[
                                { name: "Stripe", slug: "stripe" },
                                { name: "Linear", slug: "linear" },
                                { name: "Figma", slug: "figma" },
                                { name: "Loom", slug: "loom" },
                                { name: "Intercom", slug: "intercom" },
                                { name: "Asana", slug: "asana" }
                            ].map((company, i) => (
                                <div key={`top-dup2-${i}`} className="logo-pill">
                                    <div className="pill-icon-wrapper">
                                        <img 
                                            src={`https://cdn.simpleicons.org/${company.slug}`} 
                                            alt={company.name} 
                                            className="pill-logo"
                                        />
                                    </div>
                                    <span className="pill-name">{company.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* BOTTOM ROW: SCROLLS RIGHT */}
                    <div className="marquee-container marquee--right">
                        <div className="marquee-content">
                            {[
                                { name: "Supabase", slug: "supabase" },
                                { name: "Discord", slug: "discord" },
                                { name: "Arc", slug: "arc" },
                                { name: "Framer", slug: "framer" },
                                { name: "Raycast", slug: "raycast" }
                            ].map((company, i) => (
                                <div key={`bottom-${i}`} className="logo-pill">
                                    <div className="pill-icon-wrapper">
                                        <img 
                                            src={`https://cdn.simpleicons.org/${company.slug}`} 
                                            alt={company.name} 
                                            className="pill-logo"
                                        />
                                    </div>
                                    <span className="pill-name">{company.name}</span>
                                </div>
                            ))}
                            {/* Duplicate for infinite loop (Set 2) */}
                            {[
                                { name: "Supabase", slug: "supabase" },
                                { name: "Discord", slug: "discord" },
                                { name: "Arc", slug: "arc" },
                                { name: "Framer", slug: "framer" },
                                { name: "Raycast", slug: "raycast" }
                            ].map((company, i) => (
                                <div key={`bottom-dup1-${i}`} className="logo-pill">
                                    <div className="pill-icon-wrapper">
                                        <img 
                                            src={`https://cdn.simpleicons.org/${company.slug}`} 
                                            alt={company.name} 
                                            className="pill-logo"
                                        />
                                    </div>
                                    <span className="pill-name">{company.name}</span>
                                </div>
                            ))}
                            {/* Duplicate for infinite loop (Set 3) */}
                            {[
                                { name: "Supabase", slug: "supabase" },
                                { name: "Discord", slug: "discord" },
                                { name: "Arc", slug: "arc" },
                                { name: "Framer", slug: "framer" },
                                { name: "Raycast", slug: "raycast" }
                            ].map((company, i) => (
                                <div key={`bottom-dup2-${i}`} className="logo-pill">
                                    <div className="pill-icon-wrapper">
                                        <img 
                                            src={`https://cdn.simpleicons.org/${company.slug}`} 
                                            alt={company.name} 
                                            className="pill-logo"
                                        />
                                    </div>
                                    <span className="pill-name">{company.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* BENTO FEATURES SECTION */}
            <section id="features" className="features-section">
                <motion.div 
                    initial="hidden" whileInView="visible" viewport={{ once: true }} variants={sectionVariants}
                    className="section-header"
                >
                    <div className="premium-badge-wrapper">
                        <span className="premium-badge">Core Capabilities</span>
                    </div>
                    <h2 className="features-heading">The features your team will actually use</h2>
                    <p className="features-subheading">No bloat. No learning curve. Just the tools that ship work faster.</p>
                </motion.div>

                <div className="features-bento" style={{ boxSizing: 'border-box' }}>
                    {/* Hero Card */}
                    <motion.div 
                        className="feature-card card-hero"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className="bento-icon-wrapper"><Users size={22} strokeWidth={2.5} /></div>
                        <h3 className="bento-title">Your whole team, in sync</h3>
                        <p className="bento-desc">No more 'did you see my message?' — every update lands instantly.</p>
                        <div className="bento-preview-premium">
                            <ChatMockup />
                        </div>
                    </motion.div>

                    {/* Kanban Card */}
                    <motion.div 
                        className="feature-card card-kanban"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="bento-icon-wrapper"><LayoutGrid size={22} strokeWidth={2.5} /></div>
                        <h3 className="bento-title">Move work forward, visually</h3>
                        <p className="bento-desc">Drag. Drop. Done. Your workflow in one glance.</p>
                        <div className="bento-preview-premium">
                            <KanbanMockup />
                        </div>
                    </motion.div>

                    {/* Analytics Card */}
                    <motion.div 
                        className="feature-card card-analytics"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="bento-icon-wrapper"><PieChart size={22} strokeWidth={2.5} /></div>
                        <h3 className="bento-title">Know before it hurts</h3>
                        <p className="bento-desc">Spot the bottleneck before it becomes the crisis.</p>
                        <div className="bento-preview-premium">
                            <AnalyticsMockup />
                        </div>
                    </motion.div>

                    {/* Timeline Card */}
                    <motion.div 
                        className="feature-card card-timeline"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                    >
                        <div className="bento-icon-wrapper"><Clock size={22} strokeWidth={2.5} /></div>
                        <h3 className="bento-title">See the whole picture</h3>
                        <p className="bento-desc">Deadlines, dependencies, done. Plan like a pro.</p>
                        <div className="bento-preview-premium">
                            <TimelineMockup />
                        </div>
                    </motion.div>

                    {/* AI Insights Card */}
                    <motion.div 
                        className="feature-card card-ai"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="bento-icon-wrapper"><Sparkles size={22} strokeWidth={2.5} /></div>
                        <h3 className="bento-title">Like having a senior PM on call</h3>
                        <p className="bento-desc">Nexus reads your velocity and tells you what to move before you ask.</p>
                        <div className="bento-preview-premium">
                            <AIInsightsMockup />
                        </div>
                    </motion.div>

                    {/* Integrations Card */}
                    <motion.div 
                        className="feature-card card-integrations"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.6 }}
                    >
                        <div className="bento-icon-wrapper"><Zap size={22} strokeWidth={2.5} /></div>
                        <h3 className="bento-title">Plays well with your stack</h3>
                        <p className="bento-desc">Connect Slack, GitHub, Figma, Jira and 40+ tools in one click.</p>
                        <div className="bento-preview-premium">
                            <IntegrationsMockup />
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* STATS SECTION (DARK) [NEW] */}
            <section className="dark-stats-section">
                <div className="dark-stats-inner">
                    <h2 className="dark-stats-title">The numbers speak for themselves</h2>
                    <div className="dark-stats-grid">
                        {[
                            { n: "14,000+", l: "Tasks completed daily" },
                            { n: "98%", l: "Team satisfaction score" },
                            { n: "3x", l: "Faster project delivery" },
                            { n: "2,400+", l: "Teams worldwide" }
                        ].map((stat, i) => (
                            <div key={i} className="dark-stat-item">
                                <div className="stat-glow-bg" />
                                <span className="stat-value">{stat.n}</span>
                                <span className="stat-label">{stat.l}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* NEXUS NEURAL LINK Section */}
            <section id="how-it-works" className={`neural-section ${neuralVisible ? 'neural-animate' : ''}`}>
                <div className="neural-container">
                    <div className="neural-header">
                        <span className="neural-eyebrow">The Nexus Neural Link</span>
                        <h2 className="neural-headline">Setup your workspace in minutes</h2>
                    </div>

                    <div className="neural-grid">
                        {/* Step 1: Input */}
                        <div className="neural-card">
                            <div className="step-marker">1</div>
                            <h3 className="card-title">Initiate Workspace</h3>
                            <p className="card-desc">Deploy your project environment. Lightning fast deployment, zero friction.</p>
                            <div className="terminal-mock">
                                <div className="terminal-line">&gt; nexus init --project "nebula"</div>
                                <div className="terminal-line">&gt; configuring clusters...</div>
                                <div className="terminal-line">&gt; done. <span className="terminal-cursor" /></div>
                            </div>
                        </div>

                        {/* Step 2: Process */}
                        <div className="neural-card">
                            <div className="step-marker">2</div>
                            <h3 className="card-title">Neural Logic</h3>
                            <p className="card-desc">Define task lifecycles with AI-assisted priority routing.</p>
                            <div className="waterfall-mock">
                                {[1, 2, 3, 4].map(idx => (
                                    <div key={idx} className="waterfall-item" style={{ width: `${100 - idx * 15}%`, animationDelay: `${0.8 + idx * 0.15}s` }} />
                                ))}
                            </div>
                        </div>

                        {/* Step 3: Result */}
                        <div className="neural-card">
                            <div className="step-marker">3</div>
                            <h3 className="card-title">Visual Launch</h3>
                            <p className="card-desc">Monitor real-time velocity through holographic data feeds.</p>
                            <div className="conic-progress-wrap">
                                <div 
                                    className="conic-loader" 
                                    style={{ '--progress-perc': `${neuralProgress}%` }} 
                                />
                                <span className="perc-text">{neuralProgress}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* COMPARISON MATRIX (REDESIGNED 2026 STYLE) */}
            <section id="comparison" className="comparison-section">
                <div className="comparison-bg-glow" />
                <div className={`comparison-inner ${neuralVisible ? 'comparison-visible' : ''}`}>
                    <div className="comparison-header">
                        <span className="comparison-eyebrow">Comparison</span>
                        <h2 className="comparison-headline">Why teams switch to Nexus</h2>
                        <p className="comparison-subheadline">Everything you need. Nothing you don't.</p>
                    </div>

                    <div className="comparison-table-container">
                        <div className="matrix-grid">
                            {/* HEADER ROW */}
                            <div className="matrix-header-row">
                                <div className="matrix-header-cell feature-col">
                                    <span className="header-label">FEATURE</span>
                                </div>
                                <div className="matrix-header-cell nexus-col dark-header">
                                    <div className="nexus-brand-header">
                                        <div className="nexus-n-box">N</div>
                                        <span className="nexus-brand-name">NEXUS</span>
                                    </div>
                                    <div className="recommended-pill">✦ RECOMMENDED</div>
                                </div>
                                <div className="matrix-header-cell competitor-col">
                                    <span className="header-label">JIRA</span>
                                </div>
                                <div className="matrix-header-cell competitor-col">
                                    <span className="header-label">CLICKUP</span>
                                </div>
                            </div>

                            {/* FEATURE ROWS */}
                            {[
                                { 
                                    f: "AI Insights", 
                                    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.912 5.813L21 12l-7.088 3.187L12 21l-1.912-5.813L3 12l7.088-3.187L12 3z"/></svg>, 
                                    n: true, j: false, c: true 
                                },
                                { 
                                    f: "Real-time Sync", 
                                    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2v6h-6M3 12a9 9 0 0115-6.7L21 8M3 22v-6h6m12-4a9 9 0 01-15 6.7L3 16"/></svg>, 
                                    n: true, j: true, c: false 
                                },
                                { 
                                    f: "Clean UI", 
                                    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>, 
                                    n: true, j: false, c: false 
                                },
                                { 
                                    f: "Onboarding Speed", 
                                    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>, 
                                    n: true, j: false, c: true 
                                },
                                { 
                                    f: "Integrated Growth", 
                                    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/></svg>, 
                                    n: true, j: false, c: false 
                                }
                            ].map((row, i) => (
                                <div key={i} className="matrix-row">
                                    <div className="matrix-cell feature-label-cell">
                                        <div className="feature-icon-container">
                                            {row.icon}
                                        </div>
                                        <span className="feature-text">{row.f}</span>
                                    </div>
                                    <div className="matrix-cell nexus-col body-cell">
                                        <div className="nexus-check-wrapper" style={{ animationDelay: `${0.8 + i * 0.1}s` }}>
                                            <div className="nexus-check-circle">
                                                <Check size={18} strokeWidth={3} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="matrix-cell competitor-cell">
                                        {row.j ? (
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8C8273" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                        ) : (
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#BDB3A6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                        )}
                                    </div>
                                    <div className="matrix-cell competitor-cell">
                                        {row.c ? (
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8C8273" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                        ) : (
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#BDB3A6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {/* SCORE ROW */}
                            <div className="matrix-score-row">
                                <div className="matrix-cell feature-col empty-cell" />
                                <div className="matrix-cell nexus-col dark-footer">
                                    <div className="nexus-score-content">
                                        <span className="score-number">5 / 5</span>
                                        <span className="score-label">features</span>
                                    </div>
                                </div>
                                <div className="matrix-cell competitor-cell score-cell">
                                    <span className="comp-score">3 / 5</span>
                                    <div className="score-pips">
                                        {[1, 2, 3, 4, 5].map(p => (
                                            <div key={p} className={`pip-dot ${p <= 3 ? 'filled' : 'empty'}`} />
                                        ))}
                                    </div>
                                </div>
                                <div className="matrix-cell competitor-cell score-cell">
                                    <span className="comp-score">3 / 5</span>
                                    <div className="score-pips">
                                        {[1, 2, 3, 4, 5].map(p => (
                                            <div key={p} className={`pip-dot ${p <= 3 ? 'filled' : 'empty'}`} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SOCIAL PROOF STRIP */}
                    <div className="comparison-social-proof">
                        <div className="proof-avatars">
                            <div className="avatar-brand-circle" style={{ background: '#F97316', zIndex: 3 }}>
                                <Hexagon size={12} fill="white" color="white" />
                            </div>
                            <div className="avatar-brand-circle" style={{ background: '#1A1A2E', zIndex: 2, marginLeft: '-12px' }}>
                                <Zap size={10} fill="white" color="white" />
                            </div>
                            <div className="avatar-brand-circle" style={{ background: '#0D9488', zIndex: 1, marginLeft: '-12px' }}>
                                <Rocket size={10} fill="white" color="white" />
                            </div>
                        </div>
                        <div className="proof-text-block">
                            <div className="proof-line-main">2,000+ teams trust Nexus</div>
                            <div className="proof-line-sub">Start free · No credit card required</div>
                        </div>
                        <button className="comparison-cta-ghost" onClick={() => navigate("/signup")}>
                            Get started →
                        </button>
                    </div>
                </div>
            </section>

            <SectionDivider />

            <TestimonialsSection />

            <SectionDivider />

            {/* PRICING */}
            <PricingSection />

            <SectionDivider />

            <FAQSection />

            <SectionDivider />

            {/* FINAL CTA */}
            <FinalCTA />

            {/* FOOTER */}
            <Footer />

            <ConfirmLogoutModal 
                isOpen={showLogoutModal} 
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
            />
        </div>
    );
};

export default Landing;