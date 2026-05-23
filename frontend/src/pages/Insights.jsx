import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../features/workspaceSlice';
import { 
    Activity, 
    Users, 
    Target, 
    CheckCircle2, 
    AlertCircle, 
    Zap,
    LayoutDashboard,
    BarChart3,
    Briefcase,
    TrendingUp,
    Clock
} from 'lucide-react';
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    PieChart, 
    Pie, 
    Cell, 
    Legend 
} from 'recharts';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import './Insights.css';

const Insights = () => {
    const dispatch = useDispatch();
    const { currentWorkspace, analytics, loading } = useSelector(state => state.workspace);

    useEffect(() => {
        if (currentWorkspace?._id) {
            dispatch(fetchAnalytics(currentWorkspace._id));
        }
    }, [dispatch, currentWorkspace]);

    if (!currentWorkspace) {
        return (
            <div className="insights-empty">
                <LayoutDashboard size={48} opacity={0.2} />
                <h2>No Workspace Selected</h2>
                <p>Please select a workspace to view analytics.</p>
            </div>
        );
    }

    if (loading || !analytics || !analytics.pulse) {
        return (
            <div className="insights-loading">
                <div className="insights-spinner shimmer"></div>
                <p>Aggregating Deep Metrics...</p>
            </div>
        );
    }

    const { pulse, workloads, projectHealth, priorityDistro } = analytics;

    // Formatting workloads for Recharts Teammate Performance Chart
    const performanceData = workloads?.map(w => ({
        name: w.user?.name || 'Unknown',
        Completed: w.completed,
        Pending: w.pending,
        Total: w.total
    }));

    const COLORS = ['#F97316', '#3b82f6', '#10B981', '#6366f1', '#f43f5e'];

    // Calculate overall completion rhythm
    const throughputPercentage = pulse.totalTasks > 0 ? Math.round((pulse.completedTasks / pulse.totalTasks) * 100) : 0;
    const taskDensity = pulse.totalMembers > 0 ? (pulse.totalTasks / pulse.totalMembers).toFixed(1) : 0;

    return (
        <div className="insights-dashboard">
            <header className="insights-header">
                <div>
                    <h1>Workspace Intelligence</h1>
                    <p>Real-time telemetry and resource logistics for <strong>{currentWorkspace.name}</strong></p>
                </div>
                <div className="insights-global-stat">
                    <span>Throughput Rhythm</span>
                    <div className="rhythm-badge">
                        <Activity size={14} /> {throughputPercentage}% Success
                    </div>
                </div>
            </header>

            {/* SECTION A: Executive Pulse Matrix */}
            <section className="insights-section">
                <h3 className="section-title"><Zap size={18} /> Executive Pulse</h3>
                <div className="pulse-grid">
                    <div className="pulse-card">
                        <div className="pulse-icon"><Briefcase size={20} /></div>
                        <div className="pulse-data">
                            <h4>Total Projects</h4>
                            <strong>{pulse.totalProjects}</strong>
                        </div>
                    </div>
                    <div className="pulse-card">
                        <div className="pulse-icon"><Target size={20} /></div>
                        <div className="pulse-data">
                            <h4>Active Tasks</h4>
                            <strong>{pulse.totalTasks}</strong>
                        </div>
                    </div>
                    <div className="pulse-card">
                        <div className="pulse-icon success"><CheckCircle2 size={20} /></div>
                        <div className="pulse-data">
                            <h4>Finished Cycles</h4>
                            <strong>{pulse.completedTasks}</strong>
                        </div>
                    </div>
                    <div className="pulse-card">
                        <div className="pulse-icon warning"><AlertCircle size={20} /></div>
                        <div className="pulse-data">
                            <h4>Overdue Risk</h4>
                            <strong>{pulse.overdueTasks}</strong>
                        </div>
                    </div>
                </div>
            </section>

            <div className="insights-dual-layout">
                {/* SECTION B: Resource Workloads */}
                <section className="insights-section insights-workload">
                    <div className="section-header">
                        <h3 className="section-title"><Users size={18} /> Resource Logistics</h3>
                        <Badge size="sm" color="info">Density: {taskDensity} tasks/user</Badge>
                    </div>
                    <div className="workload-list">
                        {workloads?.map((worker, index) => {
                            const progObj = worker.total > 0 ? (worker.completed / worker.total) * 100 : 0;
                            return (
                                <div key={worker.user._id || index} className="workload-item">
                                    <div className="workload-user">
                                        <Avatar src={worker.user.avatar} name={worker.user.name} size="md" />
                                        <div className="workload-user-info">
                                            <h5>{worker.user.name}</h5>
                                            <span>{worker.pending} pending / {worker.total} total</span>
                                        </div>
                                    </div>
                                    <div className="workload-bar-wrap">
                                        <div className="workload-track">
                                            <div className="workload-fill" style={{ width: `${progObj}%` }}></div>
                                        </div>
                                        <span className="workload-percent">{Math.round(progObj)}%</span>
                                    </div>
                                </div>
                            );
                        })}
                        {(!workloads || workloads.length === 0) && (
                            <p className="insights-empty-text">No active workload data.</p>
                        )}
                    </div>
                </section>

                {/* SECTION C: Project Health Intelligence */}
                <section className="insights-section insights-projects">
                    <h3 className="section-title"><TrendingUp size={18} /> Project Health Matrix</h3>
                    <div className="health-grid">
                        {projectHealth?.map(proj => (
                            <div key={proj._id} className="health-card">
                                <div className="health-card-top">
                                    <h5>{proj.name}</h5>
                                    <Badge size="sm" color={proj.priority === 'high' ? 'danger' : proj.priority === 'low' ? 'info' : 'warning'}>
                                        {proj.priority}
                                    </Badge>
                                </div>
                                
                                <div className="health-metrics">
                                    <div className="h-metric">
                                        <span><CheckCircle2 size={12}/></span>
                                        <strong>{proj.completedTasks}/{proj.totalTasks} Done</strong>
                                    </div>
                                    <div className="h-metric overdue">
                                        <span><AlertCircle size={12}/></span>
                                        <strong>{proj.overdueTasks} Overdue</strong>
                                    </div>
                                </div>

                                <div className="health-bar-container">
                                    <div className="health-bar-track">
                                        <div 
                                            className={`health-bar-fill ${proj.progress === 100 ? 'complete' : ''}`} 
                                            style={{ width: `${proj.progress}%` }}
                                        ></div>
                                    </div>
                                    <span className="health-progress-text">{proj.progress}%</span>
                                </div>
                            </div>
                        ))}
                        {(!projectHealth || projectHealth.length === 0) && (
                            <p className="insights-empty-text">No active projects analyzed.</p>
                        )}
                    </div>
                </section>
            </div>

            {/* SECTION D: Graphical Intelligence */}
            <section className="insights-section insights-graphs">
                <h3 className="section-title"><BarChart3 size={18} /> Graphical Teammate Performance</h3>
                <div className="graphs-grid">
                    <div className="graph-card chart-container">
                        <h4>Teammate Velocity</h4>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={performanceData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                                <Tooltip 
                                    cursor={{ fill: 'var(--color-surface-2)' }}
                                    contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', borderRadius: '12px', color: 'var(--color-text-primary)' }}
                                />
                                <Legend verticalAlign="top" height={36} wrapperStyle={{ paddingBottom: '20px' }}/>
                                <Bar dataKey="Completed" fill="var(--color-primary)" radius={[4, 4, 0, 0]} barSize={28} />
                                <Bar dataKey="Pending" fill="var(--color-text-muted)" radius={[4, 4, 0, 0]} barSize={28} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="graph-card chart-container">
                        <h4>Task Urgency Matrix</h4>
                        {priorityDistro && priorityDistro.length > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={priorityDistro}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {priorityDistro.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)', borderRadius: '12px' }}
                                        itemStyle={{ color: 'var(--color-text-primary)' }}
                                    />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="insights-empty-chart">No priority distributions mapped.</div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Insights;
