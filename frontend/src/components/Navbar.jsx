import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  Search, 
  Menu, 
  LogOut, 
  Settings, 
  User, 
  ChevronDown, 
  Moon, 
  Sun,
  Inbox,
  CheckCircle2,
  Zap,
  ShieldCheck,
  CreditCard,
  BellOff
} from 'lucide-react';
import { logoutAsync } from '../features/authSlice';
import { toggleTheme } from '../features/themeSlice';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '../features/notificationSlice';
import { formatRelativeTime } from '../utils/formatDate';
import { Link, useNavigate } from 'react-router-dom';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import Button from './ui/Button';
import ConfirmLogoutModal from './ConfirmLogoutModal';
import './Navbar.css';

const Navbar = ({ setIsSidebarOpen }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const searchInputRef = useRef(null);
    const { user } = useSelector(state => state.auth);
    const { theme } = useSelector(state => state.theme);
    const { notifications, unreadCount } = useSelector(state => state.notifications);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    useEffect(() => {
        dispatch(fetchNotifications());
        const interval = setInterval(() => dispatch(fetchNotifications()), 30000);
        
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        
        return () => {
            clearInterval(interval);
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [dispatch]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            searchInputRef.current?.blur();
        }
    };

    const handleLogout = async () => {
        await dispatch(logoutAsync());
        navigate('/login');
    };

    return (
        <header className="dash-navbar">
            <div className="navbar-left">
                <button 
                    onClick={() => setIsSidebarOpen(prev => !prev)} 
                    className="mobile-toggle-btn"
                >
                    <Menu size={22} />
                </button>

                <form onSubmit={handleSearch} className="search-bar-form">
                    <Search className="search-icon" size={18} />
                    <input 
                        ref={searchInputRef}
                        type="text" 
                        placeholder="Search projects, tasks, or team..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input" 
                    />
                    <div className="search-shortcut">Ctrl + K</div>
                </form>
            </div>

            <div className="navbar-right">
                <button 
                    onClick={() => dispatch(toggleTheme())} 
                    className="nav-action-btn"
                    title="Toggle Theme"
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>

                <div className="nav-dropdown-wrapper">
                    <button 
                        onClick={() => { setShowNotifications(!showNotifications); setShowUserMenu(false); }} 
                        className={`nav-action-btn ${showNotifications ? 'btn--active' : ''}`}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && <span className="notification-dot">{unreadCount}</span>}
                    </button>

                    <AnimatePresence>
                        {showNotifications && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.96, y: 8 }} 
                                animate={{ opacity: 1, scale: 1, y: 0 }} 
                                exit={{ opacity: 0, scale: 0.96, y: 8 }} 
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                className="nav-dropdown notifications-panel"
                            >
                                <header className="panel-header">
                                    <h3 className="panel-title">Notifications</h3>
                                    {unreadCount > 0 && (
                                        <button onClick={() => dispatch(markAllNotificationsRead())} className="mark-read-btn">
                                            <CheckCircle2 size={14} /> Mark all read
                                        </button>
                                    )}
                                </header>
                                <div className="panel-list custom-scrollbar">
                                    {notifications.length > 0 ? notifications.slice(0, 6).map(n => (
                                        <div key={n._id} onClick={() => { dispatch(markNotificationRead(n._id)); setShowNotifications(false); }} className={`notif-row ${!n.read ? 'row--unread' : ''}`}>
                                            <div className="notif-avatar">
                                                <Inbox size={18} />
                                            </div>
                                            <div className="notif-body">
                                                <p className="notif-text">{n.message}</p>
                                                <span className="notif-time">{formatRelativeTime(n.createdAt)}</span>
                                            </div>
                                            {!n.read && <div className="unread-dot" />}
                                        </div>
                                    )) : (
                                        <div className="panel-empty" style={{ padding: '64px 32px', textAlign: 'center', backgroundColor: 'var(--color-surface)' }}>
                                            <div style={{ width: '64px', height: '64px', backgroundColor: 'var(--color-primary-light)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', margin: '0 auto 24px', color: 'var(--color-primary)' }}>
                                                <BellOff size={32} style={{ margin: '0 auto' }} />
                                            </div>
                                            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: '800', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                                                All Caught Up!
                                            </h4>
                                            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: '1.5' }}>
                                                No fresh transmissions in your orbit. We'll alert you when something shifts.
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <footer className="panel-footer">
                                    <button onClick={() => { navigate('/search?q=notifications'); setShowNotifications(false); }} className="view-all-btn">
                                        Open notifications inbox
                                    </button>
                                </footer>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="nav-dropdown-wrapper">
                    <button 
                        onClick={() => { setShowUserMenu(!showUserMenu); setShowNotifications(false); }} 
                        className={`user-profile-btn ${showUserMenu ? 'btn--active' : ''}`}
                    >
                        <Avatar name={user?.name} size="sm" src={user?.avatar} />
                        <div className="user-btn-info">
                            <span className="user-btn-name">{user?.name}</span>
                            <span className="user-btn-plan">{(user?.role || 'MEMBER').toUpperCase()}</span>
                        </div>
                        <ChevronDown size={14} className={`user-btn-chevron ${showUserMenu ? 'rotated' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {showUserMenu && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.96, y: 8 }} 
                                animate={{ opacity: 1, scale: 1, y: 0 }} 
                                exit={{ opacity: 0, scale: 0.96, y: 8 }} 
                                transition={{ duration: 0.15, ease: "easeOut" }}
                                className="nav-dropdown user-menu-panel"
                            >
                                <header className="user-panel-header">
                                    <Avatar name={user?.name} size="md" src={user?.avatar} />
                                    <div className="header-info">
                                        <p className="header-name">{user?.name}</p>
                                        <p className="header-email">{user?.email}</p>
                                        <Badge color={user?.role === 'admin' ? "danger" : "primary"} size="sm" style={{ marginTop: '4px' }}>
                                            {(user?.role || 'MEMBER').toUpperCase()}
                                        </Badge>
                                    </div>
                                </header>
                                <nav className="panel-links">
                                    <button onClick={() => { navigate('/profile'); setShowUserMenu(false); }} className="panel-link">
                                        <User size={16} /> Profile Activity
                                    </button>
                                    <button onClick={() => { navigate('/settings'); setShowUserMenu(false); }} className="panel-link">
                                        <Settings size={16} /> Preferences
                                    </button>
                                    <button onClick={() => { navigate('/billing'); setShowUserMenu(false); }} className="panel-link">
                                        <CreditCard size={16} /> Billing
                                    </button>
                                    <div className="panel-divider" />
                                    <button onClick={() => setShowLogoutModal(true)} className="panel-link link--danger">
                                        <LogOut size={16} /> Sign Out
                                    </button>
                                </nav>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {(showNotifications || showUserMenu) && (
                <div className="navbar-click-overlay" onClick={() => { setShowNotifications(false); setShowUserMenu(false); }} />
            )}

            <ConfirmLogoutModal 
                isOpen={showLogoutModal} 
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
            />
        </header>
    );
};

export default Navbar;
