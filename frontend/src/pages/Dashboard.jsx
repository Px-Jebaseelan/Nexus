import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
    Activity as ActivityIcon,
    ArrowUpRight,
    Smile,
    Search,
    MessageSquare,
    ChevronRight,
    Star,
    Plus, 
    TrendingUp, 
    CheckCircle2, 
    Clock, 
    AlertTriangle, 
    Users
} from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { fetchAnalytics, fetchActivity, fetchWorkspace } from '../features/workspaceSlice';
import CreateProjectDialog from '../components/CreateProjectDialog';
import { formatRelativeTime } from '../utils/formatDate';
import { getInitials } from '../utils/getInitials';
import Button from '../components/ui/Button';
import Avatar from '../components/ui/Avatar';
import ProgressBar from '../components/ui/ProgressBar';
import './Dashboard.css';

const StatCard = ({ icon: Icon, label, value, colorClass, loading }) => (
    <div className="stat-card">
        {loading ? (
            <div className="stat-card__skeleton shimmer">
                <div style={{ height: '12px', width: '60%', backgroundColor: 'var(--color-surface-3)', borderRadius: 'var(--radius-sm)', marginBottom: '8px' }} />
                <div style={{ height: '32px', width: '40%', backgroundColor: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)' }} />
            </div>
        ) : (
            <div className="stat-card__inner">
                <div>
                    <p className="stat-card__label">{label}</p>
                    <p className="stat-card__value">{value ?? '0'}</p>
                </div>
                <div className={`stat-card__icon-wrapper ${colorClass}`}>
                    <Icon size={20} />
                </div>
            </div>
        )}
    </div>
);

const Dashboard = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { user } = useSelector(state => state.auth);
    const { currentWorkspace, analytics, activity } = useSelector(state => state.workspace);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentWorkspace?._id) {
            setLoading(true);
            Promise.all([
                dispatch(fetchWorkspace(currentWorkspace._id)),
                dispatch(fetchAnalytics(currentWorkspace._id)),
                dispatch(fetchActivity(currentWorkspace._id)),
            ]).finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [currentWorkspace?._id, currentWorkspace?.projects?.length, dispatch]);

    const stats = [
        { icon: TrendingUp, label: 'Projects', value: analytics?.pulse?.totalProjects, colorClass: 'stat-color--blue' },
        { icon: CheckCircle2, label: 'Complete', value: analytics?.pulse?.completedTasks, colorClass: 'stat-color--emerald' },
        { icon: Clock, label: 'My Tasks', value: analytics?.pulse?.myTasks, colorClass: 'stat-color--orange' },
        { icon: AlertTriangle, label: 'Overdue', value: analytics?.pulse?.overdueTasks, colorClass: 'stat-color--red' },
        { icon: Users, label: 'Members', value: analytics?.pulse?.totalMembers, colorClass: 'stat-color--purple' },
    ];

    const firstName = user?.name?.split(' ')[0] || 'there';

    return (
        <div className="dashboard">
            {/* Header */}
            <header className="dashboard__header">
                <div>
                    <h1 className="dashboard__title">
                        Welcome back, <span className="text-gradient">{firstName}</span> <Smile size={24} style={{ verticalAlign: 'middle', marginLeft: '4px', opacity: 0.8 }} aria-hidden="true" />
                    </h1>
                    <p className="dashboard__subtitle">
                        {currentWorkspace?.name ? `Overview of ${currentWorkspace.name} operations` : 'Your workspace intelligence dashboard'}
                    </p>
                </div>
                <Button 
                    variant="primary" 
                    onClick={() => setIsDialogOpen(true)} 
                    leftIcon={<Plus size={18} />}
                    size="lg"
                >
                    New Project
                </Button>
                <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
            </header>

            {/* Stats Grid */}
            <div className="stats-grid">
                {stats.map((s) => <StatCard key={s.label} {...s} loading={loading} />)}
            </div>

            {/* Main Content Panels */}
            <div className="dashboard-panels">
                
                {/* Recent Activity */}
                <section className="dashboard-panel">
                    <header className="dashboard-panel__header">
                        <h2 className="dashboard-panel__title">Recent Activity</h2>
                        <span className="dashboard-panel__subtitle">WORKSPACE LOGS</span>
                    </header>
                    <div className="dashboard-panel__body activity-list custom-scrollbar">
                        {loading ? (
                            <div className="activity-list-skeleton">
                                {[...Array(3)].map((_, i) => (
                                    <div key={i} className="activity-item shimmer">
                                        <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--color-surface-2)', flexShrink: 0 }}></div>
                                        <div className="activity-item__content" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                                            <div style={{ height: '14px', width: '85%', backgroundColor: 'var(--color-surface-2)', borderRadius: '4px' }}></div>
                                            <div style={{ height: '12px', width: '40%', backgroundColor: 'var(--color-surface-3)', borderRadius: '4px' }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : activity?.length > 0 ? activity.map((a) => (
                            <div key={a._id} className="activity-item">
                                <Avatar name={a.user?.name} src={a.user?.avatar} size="xs" />
                                <div className="activity-item__content">
                                    <p className="activity-item__text">
                                        <strong>{a.user?.name}</strong>{' '}
                                        {a.action} {a.entity} <span className="activity-item__highlight">{a.entityName}</span>
                                    </p>
                                    <p className="activity-item__time">
                                        <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                        {formatRelativeTime(a.createdAt)}
                                    </p>
                                </div>
                            </div>
                        )) : (
                            <div className="activity-empty">
                                <ActivityIcon size={48} opacity={0.1} style={{ marginBottom: '16px' }} />
                                <p>No activity recorded in this workspace protocol.</p>
                            </div>
                        )}
                    </div>
                </section>

                {/* Projects Overview */}
                <section className="dashboard-panel">
                    <header className="dashboard-panel__header">
                        <h2 className="dashboard-panel__title">Projects</h2>
                        <span className="dashboard-panel__subtitle">PROGRESS</span>
                    </header>
                    <div className="dashboard-panel__body project-overview-list">
                        {loading ? (
                            [...Array(4)].map((_, i) => (
                                <div key={i} className="project-item shimmer">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <div style={{ height: '14px', width: '60%', backgroundColor: 'var(--color-surface-2)', borderRadius: '4px' }} />
                                        <div style={{ height: '14px', width: '20%', backgroundColor: 'var(--color-surface-3)', borderRadius: '4px' }} />
                                    </div>
                                    <div style={{ height: '8px', width: '100%', backgroundColor: 'var(--color-surface-3)', borderRadius: '4px' }} />
                                </div>
                            ))
                        ) : currentWorkspace?.projects?.length > 0 ? (
                            currentWorkspace.projects.slice(0, 5).map((p) => (
                                <div key={p._id || p.id} className="project-item">
                                    <div className="project-item__header">
                                        <span className="project-item__name">{p.name}</span>
                                        <span className="project-item__percent">{p.progress || 0}%</span>
                                    </div>
                                    <ProgressBar value={p.progress || 0} size="sm" animated />
                                </div>
                            ))
                        ) : (
                            <div className="activity-empty">
                                <Plus size={48} opacity={0.1} style={{ marginBottom: '16px' }} />
                                <p>No active projects found. Initiate a new project protocol.</p>
                            </div>
                        )}
                        {currentWorkspace?.projects?.length > 5 && (
                            <Button variant="outline" onClick={() => navigate('/projects')} size="sm" fullWidth style={{ marginTop: '16px' }}>
                                View all projects <ArrowUpRight size={14} style={{ marginLeft: '4px' }} />
                            </Button>
                        )}
                    </div>
                </section>

            </div>
        </div>
    );
};

export default Dashboard;
