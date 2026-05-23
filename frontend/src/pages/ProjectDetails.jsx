import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { 
    ArrowLeft, 
    Plus, 
    Settings, 
    BarChart3, 
    Calendar, 
    FileStack, 
    Zap,
    Users,
    CheckCircle2
} from "lucide-react";
import { getProject } from "../api/project";
import Spinner from "../components/ui/Spinner";
import ProjectAnalytics from "../components/ProjectAnalytics";
import ProjectSettings from "../components/ProjectSettings";
import CreateTaskDialog from "../components/CreateTaskDialog";
import ProjectCalendar from "../components/ProjectCalendar";
import ProjectTasks from "../components/ProjectTasks";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import "./ProjectDetails.css";

export default function ProjectDetail() {
    const [searchParams, setSearchParams] = useSearchParams();
    const tab = searchParams.get('tab');
    const { id } = useParams();

    const navigate = useNavigate();
    const projects = useSelector((state) => state?.workspace?.currentWorkspace?.projects || []);

    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [showCreateTask, setShowCreateTask] = useState(false);
    const [activeTab, setActiveTab] = useState(tab || "tasks");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (tab) setActiveTab(tab);
    }, [tab]);

    const fetchProjectDetails = async () => {
        try {
            const { data } = await getProject(id);
            if (data?.project) {
                setProject(data.project);
                setTasks(data.project.tasks || []);
            }
        } catch (err) {
            console.error("Failed to load project details:", err);
        }
    };

    useEffect(() => {
        let isMounted = true;
        const initialFetch = async () => {
            setIsLoading(true);
            await fetchProjectDetails();
            if (isMounted) setIsLoading(false);
        };

        if (id) {
            const cachedProj = projects?.find((p) => (p.id === id || p._id === id) && p.name);
            if (cachedProj) {
                setProject(cachedProj);
                setTasks(cachedProj.tasks || []);
                setIsLoading(false);
            }
            initialFetch();
        }
        return () => { isMounted = false; };
    }, [id]);

    if (isLoading && !project) {
        return (
            <div className="project-detail-page" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <Spinner size="lg" />
            </div>
        );
    }

    if (!project) {
        return (
            <div className="project-detail-page">
                <div className="project-detail-error" style={{ textAlign: 'center', padding: '120px 0' }}>
                    <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Project not found</h2>
                    <Button variant="secondary" onClick={() => navigate('/projects')}>
                        Back to Projects
                    </Button>
                </div>
            </div>
        );
    }

    const status = project.status?.toLowerCase() || 'planning';

    return (
        <div className="project-detail-page">
            <header className="project-detail-header">
                <div className="pd-header-left">
                    <button className="pd-back-btn" onClick={() => navigate('/projects')}>
                        <ArrowLeft size={20} />
                    </button>
                    <div className="pd-title-wrap">
                        <h1 className="pd-title">{project.name}</h1>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <Badge color={status === 'done' ? 'success' : 'info'} size="sm">
                                {status.replace("_", " ")}
                            </Badge>
                            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: '600' }}>
                                Created {new Date().toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>
                <Button 
                    variant="primary" 
                    leftIcon={<Plus size={18} />} 
                    onClick={() => setShowCreateTask(true)}
                    style={{ height: '44px', paddingLeft: '24px', paddingRight: '24px' }}
                >
                    New Task
                </Button>
            </header>

            <div className="pd-stats-grid">
                {[
                    { label: "Total Tasks", value: tasks.length, icon: <FileStack size={20} />, color: 'var(--color-primary)' },
                    { label: "In Progress", value: tasks.filter((t) => t.status === "IN_PROGRESS" || t.status === "TODO").length, icon: <Zap size={20} />, color: 'var(--color-warning)' },
                    { label: "Completed", value: tasks.filter((t) => t.status === "DONE").length, icon: <CheckCircle2 size={20} />, color: 'var(--color-success)' },
                    { label: "Team Members", value: project.members?.length || 0, icon: <Users size={20} />, color: 'var(--color-info)' },
                ].map((stat, idx) => (
                    <div key={idx} className="pd-stat-card">
                        <div className="pd-stat-info">
                            <span className="pd-stat-label">{stat.label}</span>
                            <span className="pd-stat-val">{stat.value}</span>
                        </div>
                        <div className="pd-stat-icon-wrap" style={{ color: stat.color }}>
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>

            <nav className="pd-tabs">
                {[
                    { key: "tasks", label: "Tasks", icon: FileStack },
                    { key: "calendar", label: "Calendar", icon: Calendar },
                    { key: "analytics", label: "Analytics", icon: BarChart3 },
                    { key: "settings", label: "Settings", icon: Settings },
                ].map((item) => (
                    <button 
                        key={item.key} 
                        onClick={() => { setActiveTab(item.key); setSearchParams({ id: id, tab: item.key }) }} 
                        className={`pd-tab ${activeTab === item.key ? "pd-tab--active" : ""}`} 
                    >
                        <item.icon size={16} />
                        {item.label}
                    </button>
                ))}
            </nav>

            <main className="pd-content">
                {activeTab === "tasks" && <ProjectTasks tasks={tasks} />}
                {activeTab === "analytics" && <ProjectAnalytics tasks={tasks} project={project} />}
                {activeTab === "calendar" && <ProjectCalendar tasks={tasks} />}
                {activeTab === "settings" && <ProjectSettings project={project} />}
            </main>

            {showCreateTask && (
                <CreateTaskDialog 
                    showCreateTask={showCreateTask} 
                    setShowCreateTask={setShowCreateTask} 
                    projectId={id}
                    onTaskCreated={fetchProjectDetails}
                />
            )}
        </div>
    );
}
