import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderOpen, 
  Users, 
  CheckSquare, 
  Calendar, 
  Bell, 
  Settings,
  ChevronDown, 
  Check,
  Plus,
  MessageCircle,
  Activity
} from 'lucide-react';
import { setCurrentWorkspace } from '../features/workspaceSlice';
import Avatar from './ui/Avatar';
import Badge from './ui/Badge';
import './Sidebar.css';

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { workspaces, currentWorkspace } = useSelector(state => state.workspace);
    const { user } = useSelector(state => state.auth);
    const [wsDropdownOpen, setWsDropdownOpen] = useState(false);

    const mainMenuItems = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Insights', href: '/insights', icon: Activity },
        { name: 'Projects', href: '/projects', icon: FolderOpen },
        { name: 'Team', href: '/team', icon: Users },
    ];

    const personalItems = [
        { name: 'My Tasks', href: '/my-tasks', icon: CheckSquare },
        { name: 'Calendar', href: '/calendar', icon: Calendar },
        { name: 'Messages', href: '/messages', icon: MessageCircle },
        { name: 'Notifications', href: '/notifications', icon: Bell },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const handleSwitchWorkspace = (id) => {
        dispatch(setCurrentWorkspace(id));
        setWsDropdownOpen(false);
    };

    return (
        <>
            {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />}

            <aside className={`sidebar-container ${isSidebarOpen ? 'sidebar-container--open' : ''}`}>
                <div className="sidebar-header">
                    <Link to="/" className="sidebar-logo">
                        <div className="sidebar-logo-glyph">N</div>
                        <span className="sidebar-logo-text">Nexus</span>
                    </Link>
                </div>

                <div className="workspace-switcher">
                    <button
                        onClick={() => setWsDropdownOpen(!wsDropdownOpen)}
                        className={`ws-switcher-btn ${wsDropdownOpen ? 'ws-switcher-btn--active' : ''}`}
                    >
                        <Avatar 
                          name={currentWorkspace?.name || 'W'} 
                          size="sm" 
                          src={currentWorkspace?.logo}
                        />
                        <div className="ws-btn-info">
                            <span className="ws-btn-name">{currentWorkspace?.name || 'Workspace'}</span>
                            <Badge variant="status" color="info" className="ws-btn-badge">Team</Badge>
                        </div>
                        <ChevronDown size={14} className="ws-btn-chevron" />
                    </button>

                    {wsDropdownOpen && (
                        <div className="ws-dropdown">
                            <div className="ws-dropdown-list">
                                {workspaces?.map(ws => (
                                    <button 
                                        key={ws._id} 
                                        onClick={() => handleSwitchWorkspace(ws._id)}
                                        className={`ws-dropdown-item ${ws._id === currentWorkspace?._id ? 'ws-item--active' : ''}`}
                                    >
                                        <Avatar name={ws.name} size="xs" src={ws.logo} />
                                        <span className="ws-item-name">{ws.name}</span>
                                        {ws._id === currentWorkspace?._id && <Check size={14} className="ws-item-check" />}
                                    </button>
                                ))}
                            </div>
                            <div className="ws-dropdown-divider" />
                            <button className="ws-create-btn" onClick={() => navigate('/onboarding')}>
                                <Plus size={14} />
                                <span>Create Workspace</span>
                            </button>
                        </div>
                    )}
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-group">
                        <span className="nav-group-title">Main</span>
                        {mainMenuItems.map(item => (
                            <NavLink
                                key={item.href}
                                to={item.href}
                                className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}
                            >
                                <item.icon size={18} className="nav-item-icon" />
                                <span className="nav-item-label">{item.name}</span>
                            </NavLink>
                        ))}
                    </div>

                    <div className="nav-group">
                        <span className="nav-group-title">Personal</span>
                        {personalItems.map(item => (
                            <NavLink
                                key={item.href}
                                to={item.href}
                                className={({ isActive }) => `nav-item ${isActive ? 'nav-item--active' : ''}`}
                            >
                                <item.icon size={18} className="nav-item-icon" />
                                <span className="nav-item-label">{item.name}</span>
                            </NavLink>
                        ))}
                    </div>
                </nav>

                <div className="sidebar-footer">

                    <div className="user-profile-section" onClick={() => navigate('/settings')}>
                        <Avatar name={user?.name} size="sm" src={user?.avatar} online />
                        <div className="user-profile-info">
                            <span className="user-name">{user?.name}</span>
                            <span className="user-status">LOGGED IN</span>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
