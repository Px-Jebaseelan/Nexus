import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, FolderX, SlidersHorizontal } from 'lucide-react';
import Spinner from '../components/ui/Spinner';
import { getProjects } from '../api/project';
import { useDebounce } from '../hooks/useDebounce';
import Button from '../components/ui/Button';
import ProjectCard from '../components/ProjectCard';
import CreateProjectDialog from '../components/CreateProjectDialog';
import EmptyState from '../components/ui/EmptyState';
import SkeletonLoader from '../components/ui/SkeletonLoader';
import './Projects.css';

const Projects = () => {
    const navigate = useNavigate();
    const { currentWorkspace } = useSelector(state => state.workspace);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const debounced = useDebounce(search);

    useEffect(() => {
        if (currentWorkspace?._id) {
            loadProjects();
        } else {
            setLoading(false);
        }
    }, [currentWorkspace?._id]);

    const loadProjects = async () => {
        setLoading(true);
        try {
            const { data } = await getProjects(currentWorkspace._id);
            setProjects(data.projects || []);
        } catch (err) {
            console.error('Failed to load projects:', err);
        } finally {
            setLoading(false);
        }
    };

    const filtered = projects.filter(p => {
        const matchSearch = !debounced || p.name.toLowerCase().includes(debounced.toLowerCase());
        const matchStatus = filterStatus === 'all' || p.status?.toLowerCase() === filterStatus.toLowerCase();
        return matchSearch && matchStatus;
    });

    const statusOptions = ['all', 'active', 'completed', 'on_hold', 'planning'];

    return (
        <div className="projects-page">
            <header className="projects-header">
                <div>
                    <h1 className="projects-title">Projects</h1>
                    <p className="projects-subtitle">Manage and track your team's initiatives</p>
                </div>
                <Button 
                    variant="primary" 
                    leftIcon={<Plus size={18} />} 
                    onClick={() => setIsCreateOpen(true)}
                    style={{ height: '44px', paddingLeft: '24px', paddingRight: '24px' }}
                >
                    New Project
                </Button>
            </header>

            <div className="projects-controls">
                <div className="controls-left">
                    <div className="projects-search-box">
                        <Search className="search-icon" size={16} />
                        <input 
                            value={search} 
                            onChange={e => setSearch(e.target.value)} 
                            placeholder="Search by project name..." 
                            className="search-input" 
                        />
                    </div>
                    <div className="filter-tabs">
                        {statusOptions.map(s => (
                            <button 
                                key={s} 
                                onClick={() => setFilterStatus(s)}
                                className={`filter-tab ${filterStatus === s ? 'filter-tab--active' : ''}`}
                            >
                                {s.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>
                {/* Possibly more controls here */}
            </div>

            {loading ? (
                <div className="projects-grid">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} style={{ height: '240px' }}>
                          <Spinner variant="skeleton" className="project-card-skeleton" />
                        </div>
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="projects-empty-wrap">
                    <EmptyState
                        title={search ? 'No projects matching your search' : 'No projects yet'}
                        description={search ? 'Try adjusting your filters or search term.' : 'Create your first project to start organizing work.'}
                        icon={<FolderX />}
                    >
                        {!search && (
                            <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
                                Create First Project
                            </Button>
                        )}
                    </EmptyState>
                </div>
            ) : (
                <motion.div 
                    layout
                    className="projects-grid"
                >
                    <AnimatePresence>
                        {filtered.map(project => (
                            <ProjectCard 
                                key={project._id || project.id} 
                                project={project} 
                            />
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}

            <CreateProjectDialog 
                isDialogOpen={isCreateOpen} 
                setIsDialogOpen={setIsCreateOpen} 
                onProjectCreated={loadProjects}
            />
        </div>
    );
};

export default Projects;
