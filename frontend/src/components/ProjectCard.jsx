import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MoreVertical, Layers, CheckCircle2, Rocket, Briefcase, Hexagon, Cpu } from "lucide-react";
import Avatar from "./ui/Avatar";
import Badge from "./ui/Badge";
import ProgressBar from "./ui/ProgressBar";
import "./ProjectCard.css";

const ICON_MAP = {
    'Briefcase': Briefcase,
    'Hexagon': Hexagon,
    'Layers': Layers,
    'Rocket': Rocket,
    'Cpu': Cpu
};

const ProjectCard = ({ project }) => {
    const status = project.status?.toLowerCase() || 'todo';
    const priority = project.priority?.toLowerCase() || 'medium';
    const progress = project.progress || 0;
    const projectColor = project.color || 'var(--color-primary)';
    
    // Resolve dynamic icon mapping, fallback to generic if unknown
    const ActiveIcon = ICON_MAP[project.emoji] || Hexagon;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            className="project-card"
            style={{ '--project-color': projectColor }}
        >
            <div className="card-accent-border" />
            
            <div className="card-header">
                <div className="header-icon-name">
                    <div className="project-icon-box" style={{ color: projectColor, backgroundColor: `${projectColor}1A` }}>
                        <ActiveIcon size={20} strokeWidth={2.5} />
                    </div>
                    <h3 className="project-name-text">{project.name}</h3>
                </div>
                <Badge color={status === 'done' ? 'success' : 'info'} size="sm">
                    {status.replace("_", " ")}
                </Badge>
            </div>

            <div className="card-body">
                <p className="project-description">
                    {project.description || "No description provided for this project."}
                </p>
                
                <div className="project-progress-container">
                    <div className="progress-info">
                        <span className="progress-label">Progress</span>
                        <span className="progress-value">{progress}%</span>
                    </div>
                    <ProgressBar value={progress} size="sm" animated />
                </div>
            </div>

            <div className="card-footer">
                <div className="footer-left">
                    <div className="avatar-stack">
                        {(project.members || []).slice(0, 3).map((member, i) => (
                            <Avatar 
                              key={i} 
                              name={member.name} 
                              size="xs" 
                              src={member.avatar} 
                              stacked 
                            />
                        ))}
                        {(project.members || []).length > 3 && (
                            <div className="avatar-plus-count">
                                +{(project.members || []).length - 3}
                            </div>
                        )}
                    </div>
                </div>

                <div className="footer-right">
                    <div className="due-date-badge">
                        <Calendar size={12} />
                        <span>
                            {project.dueDate ? new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No Date'}
                        </span>
                    </div>
                    <Badge color={priority === 'critical' ? 'danger' : (priority === 'high' ? 'primary' : 'warning')} size="sm">
                        {priority}
                    </Badge>
                </div>
            </div>

            <Link 
              to={`/projects/${project._id || project.id}`} 
              className="card-full-link" 
              aria-label="View Project" 
            />
        </motion.div>
    );
};

export default ProjectCard;
