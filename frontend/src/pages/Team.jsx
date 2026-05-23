import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Users, 
    UserPlus, 
    Mail, 
    Shield, 
    MoreVertical, 
    Trash2, 
    UserCheck,
    Search,
    TrendingUp,
    Clock,
    Clock3,
    Folder,
    Check,
    ChevronRight
} from 'lucide-react';
import { useConfirm } from '../hooks/ConfirmProvider';
import { fetchWorkspace } from '../features/workspaceSlice';
import { createOrFetchConversation, setCurrentConversation } from '../features/messagesSlice';
import { inviteMember, removeMember, updateMemberRole } from '../api/workspace';
import { addProjectMember, removeProjectMember } from '../api/project';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import './Team.css';

const Team = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const confirm = useConfirm();
    const { user } = useSelector(state => state.auth);
    const { currentWorkspace } = useSelector(state => state.workspace);
    const [search, setSearch] = useState('');
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviting, setInviting] = useState(false);
    
    // Member Settings (Workspace Role)
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState(null);
    const [updatingRole, setUpdatingRole] = useState(false);
    const [newRole, setNewRole] = useState('member');

    // Project Management (Membership)
    const [projectsOpen, setProjectsOpen] = useState(false);
    const [memberForProjects, setMemberForProjects] = useState(null);
    const [processingProject, setProcessingProject] = useState(null);

    const members = currentWorkspace?.members || [];
    const pendingInvitations = currentWorkspace?.pendingInvitations || [];
    const projects = currentWorkspace?.projects || [];
    
    // Combine members and pending invitations for display
    const allMembers = [
        ...members.map(m => ({ type: 'member', data: m })),
        ...pendingInvitations.map(inv => ({ type: 'pending', data: inv }))
    ];
    
    const filteredMembers = allMembers.filter(item => {
        const searchLower = search.toLowerCase();
        if (item.type === 'member') {
            return item.data.user.name?.toLowerCase().includes(searchLower) ||
                   item.data.user.email?.toLowerCase().includes(searchLower);
        } else {
            return item.data.email?.toLowerCase().includes(searchLower);
        }
    });

    const handleInvite = async (e) => {
        e.preventDefault();
        setInviting(true);
        try {
            const res = await inviteMember(currentWorkspace._id, { email: inviteEmail, role: 'member' });
            setInviting(false);
            setIsInviteOpen(false);
            setInviteEmail('');
            toast.success(res.data?.message || "Invitation sent successfully!");
            dispatch(fetchWorkspace(currentWorkspace._id));
        } catch (error) {
            setInviting(false);
            toast.error(error?.response?.data?.message || "Failed to send invitation");
        }
    };

    const handleRemoveMember = async (memberId) => {
        const confirmed = await confirm({
            title: 'Remove Member',
            message: 'Are you sure you want to remove this member? This action will revoke their access to the workspace and all related projects.',
            confirmText: 'Remove Member',
            type: 'danger'
        });
        
        if (!confirmed) return;
        
        try {
            await removeMember(currentWorkspace._id, memberId);
            toast.success("Member removed successfully");
            dispatch(fetchWorkspace(currentWorkspace._id));
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to remove member");
        }
    };

    const handleDirectMessage = async (memberId, memberName) => {
        try {
            const conversation = await dispatch(createOrFetchConversation(memberId)).unwrap();
            if (conversation && conversation._id) {
                dispatch(setCurrentConversation(conversation));
                navigate('/messages', { state: { conversationId: conversation._id } });
                toast.success(`Opening chat with ${memberName}...`);
            }
        } catch (error) {
            console.error('Failed to create conversation:', error);
            toast.error(error?.message || 'Failed to open chat. Please try again.');
        }
    };

    const isAdmin = (role) => role === 'ADMIN' || role === 'OWNER' || role === 'admin' || role === 'owner';

    const getCurrentUserRole = () => {
        const currentMember = currentWorkspace?.members?.find(m => (m.user._id || m.user) === user?._id);
        return currentMember?.role || null;
    };

    const canManageMembers = () => {
        const currentRole = getCurrentUserRole();
        return isAdmin(currentRole);
    };

    const handleOpenSettings = (memberId, memberName, currentRole) => {
        if (!canManageMembers()) {
            toast.error('Only workspace admins can manage member settings');
            return;
        }
        setSelectedMember({ id: memberId, name: memberName, currentRole });
        setNewRole(currentRole);
        setSettingsOpen(true);
    };

    const handleOpenProjects = (memberId, memberName) => {
        if (!canManageMembers()) {
            toast.error('Only workspace admins can manage project memberships');
            return;
        }
        setMemberForProjects({ id: memberId, name: memberName });
        setProjectsOpen(true);
    };

    const toggleProjectMembership = async (projectId, isMember) => {
        if (processingProject) return;
        setProcessingProject(projectId);
        try {
            if (isMember) {
                await removeProjectMember(projectId, memberForProjects.id);
                toast.success(`Removed from project`);
            } else {
                await addProjectMember(projectId, memberForProjects.id);
                toast.success(`Added to project`);
            }
            // Refresh content to show updated members
            dispatch(fetchWorkspace(currentWorkspace._id));
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update membership');
        } finally {
            setProcessingProject(null);
        }
    };

    const handleUpdateRole = async () => {
        if (!selectedMember || !newRole) return;
        if (newRole === selectedMember.currentRole) {
            toast.error('Please select a different role');
            return;
        }

        setUpdatingRole(true);
        try {
            await updateMemberRole(currentWorkspace._id, selectedMember.id, newRole);
            toast.success(`${selectedMember.name}'s role updated to ${newRole}`);
            setSettingsOpen(false);
            dispatch(fetchWorkspace(currentWorkspace._id));
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update role');
        } finally {
            setUpdatingRole(false);
        }
    };

    return (
        <div className="team-page">
            <header className="team-header">
                <div>
                    <h1 className="team-title">Team Members</h1>
                    <p className="projects-subtitle">Manage roles and collaborate with your workspace members</p>
                </div>
                <Button 
                    variant="primary" 
                    leftIcon={<UserPlus size={18} />} 
                    onClick={() => setIsInviteOpen(true)}
                    style={{ height: '44px', paddingLeft: '24px', paddingRight: '24px' }}
                >
                    Invite Member
                </Button>
            </header>

            <div className="team-metrics">
                <div className="metric-card">
                    <div className="metric-icon-box">
                        <Users size={24} />
                    </div>
                    <div className="metric-info">
                        <span className="metric-value">{members.length}</span>
                        <span className="metric-label">Total Members</span>
                    </div>
                </div>
                <div className="metric-card">
                    <div className="metric-icon-box">
                        <Shield size={24} />
                    </div>
                    <div className="metric-info">
                        <span className="metric-value">{members.filter(m => isAdmin(m.role)).length}</span>
                        <span className="metric-label">Admins</span>
                    </div>
                </div>
                <div className="metric-card">
                    <div className="metric-icon-box">
                        <Clock3 size={24} />
                    </div>
                    <div className="metric-info">
                        <span className="metric-value">{pendingInvitations.length}</span>
                        <span className="metric-label">Pending Invites</span>
                    </div>
                </div>
                <div className="metric-card">
                    <div className="metric-icon-box">
                        <UserCheck size={24} />
                    </div>
                    <div className="metric-info">
                        <span className="metric-value">{Math.round(members.length * 0.8)}</span>
                        <span className="metric-label">Active Now</span>
                    </div>
                </div>
            </div>

            <div className="team-controls">
                <div className="search-box">
                    <Search className="search-icon" size={16} />
                    <input 
                        className="search-input"
                        placeholder="Search members by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {filteredMembers.length === 0 ? (
                <EmptyState
                    title="No members found"
                    description={search ? "Try a different search term." : "Time to invite some teammates!"}
                    icon={<Users />}
                />
            ) : (
                <div className="team-grid">
                    {filteredMembers.map((item, i) => {
                        const isMember = item.type === 'member';
                        const data = item.data;
                        const name = isMember ? data.user.name : data.email;
                        const email = isMember ? data.user.email : data.email;
                        const avatar = isMember ? data.user.avatar : null;
                        const role = isMember ? data.role : data.role;
                        const status = isMember ? 'verified' : 'pending';
                        const id = isMember ? data.user._id : data._id;

                        return (
                            <motion.div 
                                key={id}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={`member-card ${status === 'pending' ? 'member-card--pending' : ''}`}
                            >
                                <div className="member-card-header">
                                    <div className="member-info-main">
                                        <Avatar 
                                            name={name} 
                                            src={avatar} 
                                            size="md" 
                                            status={isMember ? "online" : null}
                                        />
                                        <div className="name-role">
                                            <span className="member-name">{name}</span>
                                            <span className="member-email">{email}</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                        <Badge 
                                            color={status === 'pending' ? 'warning' : (isAdmin(role) ? 'primary' : 'info')} 
                                            size="sm"
                                        >
                                            {status === 'pending' ? 'Pending' : role}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="member-card-footer">
                                    <span className="joined-date">
                                        {isMember 
                                            ? `Joined ${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
                                            : `Invited ${new Date(data.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                                        }
                                    </span>
                                    <div className="member-actions">
                                        {isMember ? (
                                            <>
                                                <button 
                                                    className="action-btn" 
                                                    title="Direct Message" 
                                                    onClick={() => handleDirectMessage(id, name)}
                                                >
                                                    <Mail size={16} />
                                                </button>
                                                <button 
                                                    className="action-btn" 
                                                    title="Project Membership" 
                                                    onClick={() => handleOpenProjects(id, name)}
                                                    style={{ opacity: canManageMembers() ? 1 : 0.5, cursor: canManageMembers() ? 'pointer' : 'not-allowed' }}
                                                >
                                                    <Folder size={16} />
                                                </button>
                                                <button 
                                                    className="action-btn" 
                                                    title="Workspace Settings" 
                                                    onClick={() => handleOpenSettings(id, name, role)}
                                                    style={{ opacity: canManageMembers() ? 1 : 0.5, cursor: canManageMembers() ? 'pointer' : 'not-allowed' }}
                                                >
                                                    <Shield size={16} />
                                                </button>
                                                <button 
                                                    className="action-btn action-btn--danger" 
                                                    title="Remove from Workspace" 
                                                    onClick={() => handleRemoveMember(id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <button 
                                                className="action-btn action-btn--danger" 
                                                title="Revoke Invitation" 
                                                onClick={async () => {
                                                    const confirmed = await confirm({
                                                        title: 'Revoke Invitation',
                                                        message: 'Are you sure you want to revoke this invitation? The recipient will no longer be able to join using the previous link.',
                                                        confirmText: 'Revoke',
                                                        type: 'danger'
                                                    });
                                                    if (confirmed) {
                                                        toast.error("Revoke functionality will be implemented");
                                                    }
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Invite Modal */}
            <Modal 
                isOpen={isInviteOpen} 
                onClose={() => setIsInviteOpen(false)}
                title="Invite New Member"
                size="sm"
            >
                <form onSubmit={handleInvite} className="invite-form">
                    <p className="invite-desc" style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
                        Invite a new teammate to <strong>{currentWorkspace?.name}</strong> to start collaborating on projects.
                    </p>
                    <Input 
                        label="Email Address"
                        placeholder="colleague@company.com"
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        icon={<Mail size={16} />}
                        required
                        fullWidth
                    />
                    <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                        <Button variant="outline" fullWidth onClick={() => setIsInviteOpen(false)}>Cancel</Button>
                        <Button variant="primary" fullWidth type="submit" disabled={inviting}>
                            {inviting ? 'Inviting...' : 'Send Invitation'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Workspace Settings Modal */}
            <Modal 
                isOpen={settingsOpen} 
                onClose={() => setSettingsOpen(false)}
                title={`Workspace Settings: ${selectedMember?.name}`}
                size="sm"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ padding: '16px', backgroundColor: 'var(--color-surface-2)', borderRadius: 'var(--radius-lg)' }}>
                        <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Current Role</p>
                        <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--color-text-primary)' }}>{selectedMember?.currentRole}</p>
                    </div>

                    <div>
                        <label style={{ fontSize: '14px', fontWeight: '600', display: 'block', marginBottom: '8px', color: 'var(--color-text-primary)' }}>
                            Change Role To
                        </label>
                        <select 
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                border: '1px solid var(--color-border)',
                                borderRadius: 'var(--radius-lg)',
                                backgroundColor: 'var(--color-surface-3)',
                                color: 'var(--color-text-primary)',
                                fontSize: '14px',
                                cursor: 'pointer',
                                fontWeight: '500'
                            }}
                        >
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                            <option value="owner">Owner</option>
                        </select>
                    </div>

                    <div style={{ padding: '12px', backgroundColor: 'var(--color-info-light)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-info-muted)' }}>
                        <p style={{ fontSize: '12px', color: 'var(--color-info)', margin: 0 }}>
                            <strong>Note:</strong> Admins can manage members and projects. Owners have full control of the workspace.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <Button 
                            variant="outline" 
                            fullWidth 
                            onClick={() => setSettingsOpen(false)}
                            disabled={updatingRole}
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="primary" 
                            fullWidth 
                            onClick={handleUpdateRole}
                            disabled={updatingRole || newRole === selectedMember?.currentRole}
                        >
                            {updatingRole ? 'Updating...' : 'Update Role'}
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Project Membership Modal */}
            <Modal
                isOpen={projectsOpen}
                onClose={() => setProjectsOpen(false)}
                title={`Manage Projects: ${memberForProjects?.name}`}
                size="sm"
            >
                <div className="project-management-list">
                    {projects.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', py: 4 }}>No projects in this workspace yet.</p>
                    ) : (
                        projects.map(project => {
                            const isMember = project.members?.some(m => (m._id || m.id || m) === memberForProjects?.id);
                            const isProcessing = processingProject === project._id;

                            return (
                                <div 
                                    key={project._id} 
                                    className={`project-check-item ${isMember ? 'project-check-item--active' : ''}`}
                                    onClick={() => !isProcessing && toggleProjectMembership(project._id, isMember)}
                                >
                                    <div className="project-check-info">
                                        <span className="project-check-name">{project.name}</span>
                                        <span className="project-check-status">{project.status}</span>
                                    </div>
                                    <div className="project-checkbox-custom">
                                        {(isMember || isProcessing) && (
                                            isProcessing ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: 12, height: 12, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }} /> : <Check size={14} />
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
                <div style={{ marginTop: '24px' }}>
                    <Button variant="outline" fullWidth onClick={() => setProjectsOpen(false)}>Done</Button>
                </div>
            </Modal>
        </div>
    );
};

export default Team;