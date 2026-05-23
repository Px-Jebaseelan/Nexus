import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ChevronDown, Plus, Check, Globe, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchWorkspace } from '../features/workspaceSlice';
import Avatar from './ui/Avatar';
import './WorkspaceDropdown.css';

const WorkspaceDropdown = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const { workspaces, currentWorkspace } = useSelector(state => state.workspace);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSwitch = (id) => {
        dispatch(fetchWorkspace(id));
        setIsOpen(false);
        navigate('/dashboard');
    };

    return (
        <div className="wsd-container" ref={dropdownRef}>
            <button 
                className={`wsd-trigger ${isOpen ? 'active' : ''}`} 
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="wsd-trigger-info">
                    <Avatar 
                        name={currentWorkspace?.name} 
                        src={currentWorkspace?.avatar} 
                        size="sm" 
                        variant="square" 
                    />
                    <div className="wsd-text-wrap">
                        <p className="wsd-name">{currentWorkspace?.name || 'Loading...'}</p>
                        <p className="wsd-meta">WORKSPACE ACCOUNT</p>
                    </div>
                </div>
                <ChevronDown size={14} className="wsd-chevron" />
            </button>

            {isOpen && (
                <div className="wsd-menu">
                    <div className="wsd-menu-inner custom-scrollbar">
                        <p className="wsd-menu-label">Your Workspaces</p>
                        {workspaces.map(ws => (
                            <div 
                                key={ws._id} 
                                className={`wsd-item ${ws._id === currentWorkspace?._id ? 'wsd-item--active' : ''}`}
                                onClick={() => handleSwitch(ws._id)}
                            >
                                <Avatar 
                                    name={ws.name} 
                                    src={ws.avatar} 
                                    size="xs" 
                                    variant="square" 
                                />
                                <div className="wsd-item-info">
                                    <p className="wsd-item-name">{ws.name}</p>
                                    <p className="wsd-item-meta">{ws.members?.length || 0} Members</p>
                                </div>
                                {ws._id === currentWorkspace?._id && <Check size={14} className="wsd-item-check" />}
                            </div>
                        ))}
                    </div>
                    <div className="wsd-divider" />
                    <button className="wsd-create-btn" onClick={() => { navigate('/onboarding'); setIsOpen(false); }}>
                        <Plus size={16} />
                        Create New Workspace
                    </button>
                    <div className="wsd-divider" />
                    <button className="wsd-item" style={{ margin: '8px', padding: '10px 16px', borderRadius: 'var(--radius-xl)' }} onClick={() => { navigate('/settings'); setIsOpen(false); }}>
                        <Globe size={14} style={{ color: 'var(--color-primary)' }} />
                        <span className="wsd-item-name">Network Settings</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default WorkspaceDropdown;
