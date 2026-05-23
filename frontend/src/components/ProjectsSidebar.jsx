import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronRightIcon, SettingsIcon, KanbanIcon, ChartColumnIcon, CalendarIcon, ArrowRightIcon } from 'lucide-react';
import { useSelector } from 'react-redux';
import "./ProjectsSidebar.css";

const ProjectSidebar = () => {

    const location = useLocation();
    const [expandedProjects, setExpandedProjects] = useState(new Set());
    const [searchParams] = useSearchParams();

    const projects = useSelector(
        (state) => state?.workspace?.currentWorkspace?.projects || []
    );

    const getProjectSubItems = (projectId) => [
        { title: 'Tasks', icon: KanbanIcon, url: `/projects/${projectId}?tab=tasks` },
        { title: 'Analytics', icon: ChartColumnIcon, url: `/projects/${projectId}?tab=analytics` },
        { title: 'Calendar', icon: CalendarIcon, url: `/projects/${projectId}?tab=calendar` },
        { title: 'Settings', icon: SettingsIcon, url: `/projects/${projectId}?tab=settings` }
    ];

    const toggleProject = (id) => {
        const newSet = new Set(expandedProjects);
        newSet.has(id) ? newSet.delete(id) : newSet.add(id);
        setExpandedProjects(newSet);
    };

    return (
        <div className="psidebar-container">
            <div className="psidebar-header">
                <h3 className="psidebar-title">Projects</h3>
                <Link to="/projects">
                    <button className="psidebar-link-btn">
                        <ArrowRightIcon size={12} />
                    </button>
                </Link>
            </div>

            <div className="psidebar-list">
                {projects.map((project) => (
                    <div key={project.id || project._id}>
                        <button onClick={() => toggleProject(project.id || project._id)} className="psidebar-btn" >
                            <ChevronRightIcon size={12} className={`psidebar-chevron ${expandedProjects.has(project.id || project._id) ? 'psidebar-chevron--expanded' : ''}`} />
                            <div className="psidebar-dot" />
                            <span className="psidebar-name">{project.name}</span>
                        </button>

                        {expandedProjects.has(project.id || project._id) && (
                            <div className="psidebar-sublist">
                                {getProjectSubItems(project.id || project._id).map((subItem) => {
                                    const isActive =
                                        location.pathname === `/projects/${project.id || project._id}` &&
                                        searchParams.get('tab') === subItem.title.toLowerCase();

                                    return (
                                        <Link key={subItem.title} to={subItem.url} className={`psidebar-subitem ${isActive ? 'psidebar-subitem--active' : ''}`} >
                                            <subItem.icon size={12} />
                                            {subItem.title}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProjectSidebar;