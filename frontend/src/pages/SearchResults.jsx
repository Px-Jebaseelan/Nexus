import { useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    Layers, 
    CheckCircle2, 
    User, 
    Calendar,
    ChevronRight,
    SearchX,
    Filter,
    LayoutGrid,
    ListTodo,
    ExternalLink,
    Zap
} from 'lucide-react';
import { fetchSearchResults } from '../features/workspaceSlice';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import './SearchResults.css';

const SearchResults = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const dispatch = useDispatch();
    const { currentWorkspace, searchResults, loading } = useSelector(state => state.workspace);

    useEffect(() => {
        if (currentWorkspace?._id && query) {
            dispatch(fetchSearchResults({ id: currentWorkspace._id, query }));
        }
    }, [dispatch, currentWorkspace, query]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 12 },
        visible: { opacity: 1, y: 0 }
    };

    if (loading && !searchResults.projects.length && !searchResults.tasks.length) {
        return (
            <div className="activity-empty" style={{ minHeight: '600px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div className="sresults-load-icon shimmer" style={{ backgroundColor: 'var(--color-surface-2)', padding: '24px', borderRadius: 'var(--radius-xl)', marginBottom: '16px' }}>
                    <Search size={32} color="var(--color-primary)" />
                </div>
                <p className="sresults-load-text">Synchronizing assets for "{query}"...</p>
            </div>
        );
    }

    return (
        <div className="sresults-container">
            {/* Search Header */}
            <header className="sresults-header">
                <div className="sresults-title-group">
                    <div className="sresults-title-row">
                        <div className="sresults-title-icon-wrap">
                            <Search size={22} />
                        </div>
                        <h1 className="sresults-title">Search Intelligence</h1>
                    </div>
                    <p className="sresults-subtitle">
                        Retrieved <span className="sresults-highlight">{searchResults.meta?.totalProjects + searchResults.meta?.totalTasks || 0}</span> matches for artifact "{query}"
                    </p>
                </div>
                <div className="sresults-actions">
                    <button className="sresults-filter-btn">
                        <Filter size={14} />
                        Parameters
                    </button>
                    <div className="sresults-view-toggles">
                        <button className="sresults-toggle-btn sresults-toggle-btn--active"><LayoutGrid size={16} /></button>
                        <button className="sresults-toggle-btn"><ListTodo size={16} /></button>
                    </div>
                </div>
            </header>

            {/* Results Grid */}
            <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="sresults-grid"
            >
                {/* Projects Column */}
                <section className="sresults-col">
                    <div className="sresults-col-header">
                        <div className="sresults-col-title-group">
                            <Layers size={18} />
                            <h3 className="sresults-col-title">Matching Projects</h3>
                        </div>
                        <span className="sresults-col-count">{searchResults.projects.length}</span>
                    </div>

                    <div className="sresults-list">
                        <AnimatePresence mode="popLayout">
                            {searchResults.projects.length > 0 ? (
                                searchResults.projects.map((project) => (
                                    <motion.div 
                                        key={project._id}
                                        variants={itemVariants}
                                        layout
                                    >
                                        <Link to={`/projects/${project._id}`} className="sresults-pcard">
                                            <div className="sresults-pcard-top">
                                                <div className="sresults-pcard-info">
                                                    <h4 className="sresults-pcard-title">{project.name}</h4>
                                                    <p className="sresults-pcard-desc">{project.description}</p>
                                                </div>
                                                <div className="sresults-pcard-icon" style={{ color: 'var(--color-primary)' }}>
                                                    <ExternalLink size={18} />
                                                </div>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                                <div style={{ display: 'flex', overlap: '-8px' }}>
                                                    {project.members?.slice(0, 3).map((m, i) => (
                                                        <Avatar key={i} name={m.name} src={m.avatar} size="xs" />
                                                    ))}
                                                </div>
                                                <Badge color={project.priority?.toLowerCase() === 'high' ? 'danger' : 'info'} size="sm">
                                                    {project.priority || "Medium"} Priority
                                                </Badge>
                                            </div>
                                        </Link>
                                    </motion.div>
                                ))
                            ) : !loading && (
                                <div className="activity-empty" style={{ padding: '64px 0' }}>
                                    <div className="sresults-empty-icon" style={{ marginBottom: '16px' }}><SearchX size={32} opacity={0.2} /></div>
                                    <p>No project assets found.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </section>

                {/* Tasks Column */}
                <section className="sresults-col">
                    <div className="sresults-col-header">
                        <div className="sresults-col-title-group">
                            <Zap size={18} />
                            <h3 className="sresults-col-title">Matching Tasks</h3>
                        </div>
                        <span className="sresults-col-count">{searchResults.tasks.length}</span>
                    </div>

                    <div className="sresults-list">
                        <AnimatePresence mode="popLayout">
                            {searchResults.tasks.length > 0 ? (
                                searchResults.tasks.map((task) => (
                                    <motion.div 
                                        key={task._id}
                                        variants={itemVariants}
                                        layout
                                        className="sresults-tcard"
                                        onClick={() => window.location.href = `/tasks?projectId=${task.project?._id}&taskId=${task._id}`}
                                    >
                                        <div className={`sresults-tcard-check sresults-tcard-check--${task.status === 'done' ? 'done' : 'pending'}`}>
                                            {task.status === 'done' ? <CheckCircle2 size={18} /> : <Zap size={16} />}
                                        </div>
                                        <div className="sresults-tcard-body">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                                <span className="sresults-tcard-project">{task.project?.name || 'NO PROJECT'}</span>
                                            </div>
                                            <h4 className="sresults-tcard-title">{task.title}</h4>
                                        </div>
                                        <div className="sresults-tcard-right">
                                            <div className="sresults-tcard-date">
                                                <Calendar size={12} />
                                                <span>{task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}</span>
                                            </div>
                                            <Avatar name={task.assignee?.name} src={task.assignee?.avatar} size="xs" />
                                        </div>
                                    </motion.div>
                                ))
                            ) : !loading && (
                                <div className="activity-empty" style={{ padding: '64px 0' }}>
                                    <div className="sresults-empty-icon" style={{ marginBottom: '16px' }}><SearchX size={32} opacity={0.2} /></div>
                                    <p>No task entries synchronized.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </section>
            </motion.div>
        </div>
    );
};

export default SearchResults;
