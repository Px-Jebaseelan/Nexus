import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus, FolderOpen, Rocket } from "lucide-react";
import { useSelector } from "react-redux";
import CreateProjectDialog from "./CreateProjectDialog";
import Button from "./ui/Button";
import Badge from "./ui/Badge";
import ProgressBar from "./ui/ProgressBar";
import EmptyState from "./ui/EmptyState";
import "./ProjectOverview.css";

const ProjectOverview = () => {
    const currentWorkspace = useSelector((state) => state?.workspace?.currentWorkspace || null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        setProjects(currentWorkspace?.projects || []);
    }, [currentWorkspace]);

    if (!currentWorkspace) return null;

    return (
        <div className="project-overview-card">
            <div className="overview-header">
                <div className="header-text">
                    <h2 className="overview-title">Project Overview</h2>
                    <p className="overview-subtitle">Latest initiatives in {currentWorkspace.name}</p>
                </div>
                <div className="header-actions">
                    <Button 
                        variant="outline" 
                        size="sm" 
                        leftIcon={<Plus size={14} />}
                        onClick={() => setIsDialogOpen(true)}
                    >
                        New Project
                    </Button>
                    <Link to="/projects" className="view-all-link">
                        View all <ArrowRight size={14} />
                    </Link>
                </div>
            </div>

            <div className="overview-content">
                {projects.length === 0 ? (
                    <EmptyState
                        title="No projects yet"
                        description="Start by creating your first project to organize your team's work."
                        icon={<FolderOpen />}
                    >
                        <Button variant="primary" onClick={() => setIsDialogOpen(true)}>
                            Create First Project
                        </Button>
                    </EmptyState>
                ) : (
                    <div className="overview-list">
                        {projects.slice(0, 4).map((project, i) => (
                            <Link 
                                key={project.id || project._id} 
                                to={`/projectsDetail?id=${project.id || project._id}&tab=tasks`} 
                                className="overview-item"
                            >
                                <div className="item-main">
                                    <div className="item-icon">
                                        {project.emoji || <Rocket size={20} strokeWidth={2.5} />}
                                    </div>
                                    <div className="item-info">
                                        <h3 className="item-title">{project.name}</h3>
                                        <div className="item-meta">
                                            <Badge color="info" size="sm" variant="status">
                                                {project.status?.replace('_', ' ') || 'Planning'}
                                            </Badge>
                                            <span className="item-tasks-count">
                                                {project.tasks?.length || 0} tasks
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="item-progress">
                                    <div className="progress-text">
                                        <span>{project.progress || 0}%</span>
                                    </div>
                                    <ProgressBar value={project.progress || 0} size="sm" animated={false} />
                                </div>
                                
                                <ArrowRight size={16} className="item-arrow" />
                            </Link>
                        ))}
                    </div>
                )}
            </div>

            <CreateProjectDialog 
                isDialogOpen={isDialogOpen} 
                setIsDialogOpen={setIsDialogOpen} 
            />
        </div>
    );
}

export default ProjectOverview;
