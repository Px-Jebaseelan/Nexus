import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
    User, Mail, Lock, Shield, Calendar, Camera, Globe, 
    Github, Twitter, Linkedin, MapPin, Eye, EyeOff, 
    ArrowRight, ChevronRight, Zap, Award, Activity
} from 'lucide-react';
import { updateMe, changePassword } from '../features/authSlice';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import './Profile.css';

const Profile = () => {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const { user, loading } = useSelector((state) => state.auth);
    
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        bio: user?.bio || '',
        location: user?.location || '',
        website: user?.website || '',
        github: user?.github || '',
        twitter: user?.twitter || '',
        linkedin: user?.linkedin || '',
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    useEffect(() => {
        if (user) {
            setProfileData({ 
                name: user.name || '', 
                email: user.email || '',
                bio: user.bio || '',
                location: user.location || '',
                website: user.website || '',
                github: user.github || '',
                twitter: user.twitter || '',
                linkedin: user.linkedin || '',
            });
        }
    }, [user]);

    useEffect(() => {
        if (location.hash === '#security') {
            setTimeout(() => {
                const el = document.getElementById('security');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }, [location.hash]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            await dispatch(updateMe(profileData)).unwrap();
            toast.success('Identity synchronized successfully!');
        } catch (err) {
            toast.error(err || 'Failed to update profile');
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error('Passwords mismatch confirmed');
        }
        if (passwordData.newPassword.length < 8) {
            return toast.error('New password must meet 8-character threshold');
        }

        try {
            await dispatch(changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            })).unwrap();
            
            toast.success('Security credentials rotated successfully!');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err || 'Failed to rotate credentials');
        }
    };

    return (
        <div className="profile">
            <header className="profile__hero">
                <div className="profile__avatar-wrapper">
                    <Avatar name={user?.name} src={user?.avatar} size="xl" />
                    <button className="profile__cam-btn" title="Change Avatar">
                        <Camera size={20} />
                    </button>
                </div>

                <div className="profile__info">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' }}>
                        <h1 className="profile__name">{user?.name}</h1>
                        <Badge color="primary" size="sm" variant="status">
                            Verified Agent
                        </Badge>
                    </div>
                    
                    <div className="profile__meta">
                        <div className="profile__meta-item"><Mail size={16} /> {user?.email}</div>
                        {profileData.location && <div className="profile__meta-item"><MapPin size={16} /> {profileData.location}</div>}
                        <div className="profile__meta-item"><Calendar size={16} /> Since {new Date(user?.createdAt || Date.now()).getFullYear()}</div>
                    </div>

                    <div className="profile__actions">
                        <Button variant="primary" leftIcon={<Zap size={18} />} onClick={() => navigate('/billing')}>Upgrade Plan</Button>
                        <div style={{ display: 'flex', gap: '12px', color: 'var(--color-text-muted)' }}>
                            <Github size={20} style={{ cursor: 'pointer' }} />
                            <Twitter size={20} style={{ cursor: 'pointer' }} />
                            <Linkedin size={20} style={{ cursor: 'pointer' }} />
                        </div>
                    </div>
                </div>
            </header>

            <div className="profile-grid">
                <main className="profile-main">
                    {/* Identity Card */}
                    <div className="profile-card">
                        <header className="profile-card__header">
                            <div className="profile-card__header-left">
                                <div className="profile-card__icon-wrap"><User size={20} /></div>
                                <h3 className="profile-card__title">Identity Details</h3>
                            </div>
                            <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--color-text-muted)' }}>VERIFIED</span>
                        </header>

                        <form onSubmit={handleProfileUpdate} className="profile-form">
                            <div className="form-grid">
                                <Input 
                                    label="Full Name"
                                    value={profileData.name}
                                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                    placeholder="Enter your name"
                                    fullWidth
                                />
                                <Input 
                                    label="Email Matrix"
                                    value={profileData.email}
                                    disabled
                                    placeholder="name@nexus.io"
                                    fullWidth
                                />
                                <div className="form-group--full">
                                    <label className="form-label">Professional Bio</label>
                                    <textarea 
                                        value={profileData.bio}
                                        onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                                        className="form-textarea"
                                        placeholder="Describe your role and expertise..."
                                        rows={4}
                                    />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                                <Button variant="primary" type="submit" disabled={loading}>
                                    {loading ? 'Synchronizing...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Security Card */}
                    <div className="profile-card" id="security" style={{ scrollMarginTop: '24px' }}>
                        <header className="profile-card__header">
                            <div className="profile-card__header-left">
                                <div className="profile-card__icon-wrap" style={{ color: 'var(--color-danger)', backgroundColor: 'var(--color-danger-light)' }}>
                                    <Shield size={20} />
                                </div>
                                <h3 className="profile-card__title">Security Protocol</h3>
                            </div>
                        </header>

                        <form onSubmit={handlePasswordUpdate} className="profile-form">
                            <Input 
                                label="Current Password"
                                type={showPasswords.current ? "text" : "password"}
                                value={passwordData.currentPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                fullWidth
                                // Note: In a real app, I'd add the toggle icon inside Input
                            />
                            <div className="form-grid" style={{ marginTop: '20px' }}>
                                <Input 
                                    label="New Password"
                                    type={showPasswords.new ? "text" : "password"}
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    fullWidth
                                />
                                <Input 
                                    label="Confirm Rotation"
                                    type={showPasswords.confirm ? "text" : "password"}
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                    fullWidth
                                />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                                <Button variant="outline" type="submit">Update Security Key</Button>
                            </div>
                        </form>
                    </div>
                </main>

                <aside className="profile-side">
                    <div className="profile-card score-widget">
                        <h4 className="score-widget__label">Impact Score</h4>
                        <div className="score-widget__val">Elite</div>
                        <p className="score-widget__desc">
                            Your performance index is currently in the top 5% of this workspace.
                        </p>
                        <div className="score-widget__stats">
                            <div className="score-stat">
                                <span className="score-stat__label">Workspaces</span>
                                <span className="score-stat__val">{user?.workspaces?.length || 0}</span>
                            </div>
                            <div className="score-stat">
                                <span className="score-stat__label">Role</span>
                                <span className="score-stat__val" style={{ textTransform: 'capitalize' }}>{user?.role || 'Member'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="profile-card social-widget">
                        <header style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                            <Globe size={18} color="var(--color-primary)" />
                            <h4 style={{ fontWeight: '700' }}>Social Presence</h4>
                        </header>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <Input label="GitHub" icon={<Github size={14} />} value={profileData.github} onChange={(e) => setProfileData({...profileData, github: e.target.value})} fullWidth size="sm" />
                            <Input label="LinkedIn" icon={<Linkedin size={14} />} value={profileData.linkedin} onChange={(e) => setProfileData({...profileData, linkedin: e.target.value})} fullWidth size="sm" />
                            <Input label="Twitter" icon={<Twitter size={14} />} value={profileData.twitter} onChange={(e) => setProfileData({...profileData, twitter: e.target.value})} fullWidth size="sm" />
                            <Button 
                                type="button"
                                variant="outline" 
                                size="sm" 
                                style={{ marginTop: '8px', width: '100%' }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleProfileUpdate(e);
                                }}
                                disabled={loading}
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </Button>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default Profile;
