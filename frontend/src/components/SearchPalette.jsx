import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    Folder, 
    CheckSquare, 
    Settings, 
    User, 
    Command, 
    ArrowRight,
    Zap,
    Layout,
    Clock,
    CornerDownLeft,
    ChevronsUpDown
} from 'lucide-react';
import './SearchPalette.css';

const SearchPalette = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const { currentWorkspace } = useSelector(state => state.workspace);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setIsOpen(prev => !prev);
            }
            if (e.key === 'Escape') setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            setSelectedIndex(0);
        }
    }, [isOpen]);

    useEffect(() => {
        // Zero-Trust Safety: Reset if no query
        if (!query.trim()) {
            setResults([]);
            setSelectedIndex(0);
            return;
        }

        try {
            const projects = currentWorkspace?.projects || [];
            
            // Nested safety check for tasks
            const allTasks = projects.flatMap(p => {
                const tasksArray = Array.isArray(p.tasks) ? p.tasks : [];
                return tasksArray.map(t => ({ 
                    ...t, 
                    projectName: p.name || "Unknown Project", 
                    projectId: p._id || p.id,
                    type: 'task' 
                }));
            });
            
            const lowerQuery = query.toLowerCase();

            const filteredProjects = projects
                .filter(p => (p.name || "").toLowerCase().includes(lowerQuery))
                .map(p => ({ ...p, type: 'project' }));
                
            const filteredTasks = allTasks
                .filter(t => (t.title || t.name || "").toLowerCase().includes(lowerQuery))
                .slice(0, 5);

            setResults([...filteredProjects, ...filteredTasks]);
            setSelectedIndex(0); // Reset selection on new results
        } catch (error) {
            console.error("Search Filtering Error:", error);
            setResults([]);
        }
    }, [query, currentWorkspace]);

    const handleSelect = (item) => {
        if (!item) return;
        
        if (item.type === 'project') {
            navigate(`/projectsDetail?id=${item._id || item.id}`);
        } else if (item.type === 'task') {
            navigate(`/projectsDetail?id=${item.projectId}&tab=tasks`);
        } else if (item.path) {
            navigate(item.path);
        }
        
        setIsOpen(false);
        setQuery('');
    };

    const quickActions = [
        { icon: <Zap size={16} />, label: 'My Tasks', path: '/tasks', hint: 'Go to tasks' },
        { icon: <User size={16} />, label: 'Profile Activity', path: '/profile', hint: 'View profile' },
        { icon: <Settings size={16} />, label: 'Nexus Settings', path: '/settings', hint: 'Manage app' }
    ];

    const currentTotal = query.trim() ? results.length : quickActions.length;

    const onKeyDown = (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % currentTotal);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + currentTotal) % currentTotal);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (query.trim() && results.length > 0) {
                handleSelect(results[selectedIndex]);
            } else if (!query.trim()) {
                handleSelect(quickActions[selectedIndex]);
            }
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="search-palette-overlay" onClick={() => setIsOpen(false)}>
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.98, y: -20 }}
                        className="search-palette-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="search-input-wrapper">
                            <Search className="search-bar-icon" size={18} />
                            <input 
                                ref={inputRef}
                                className="palette-input"
                                placeholder="Search everything in Nexus..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={onKeyDown}
                            />
                            <div className="esc-hint">ESC</div>
                        </div>

                        <div className="results-container custom-scrollbar">
                            {!query.trim() ? (
                                <div className="palette-suggestions">
                                    <p className="suggestion-title">Quick Actions</p>
                                    <div className="suggestion-grid">
                                        {quickActions.map((action, i) => (
                                            <button 
                                                key={i} 
                                                className={`suggest-item ${selectedIndex === i ? 'result--active' : ''}`}
                                                onMouseEnter={() => setSelectedIndex(i)}
                                                onClick={() => handleSelect(action)}
                                            >
                                                <div className="suggest-label-row">
                                                    {action.icon}
                                                    <span>{action.label}</span>
                                                </div>
                                                <span className="suggest-action-hint">{action.hint}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : results.length > 0 ? (
                                <div className="results-list">
                                    <p className="suggestion-title">Search Results</p>
                                    {results.map((item, i) => (
                                        <button
                                            key={i}
                                            className={`result-item ${selectedIndex === i ? 'result--active' : ''}`}
                                            onMouseEnter={() => setSelectedIndex(i)}
                                            onClick={() => handleSelect(item)}
                                        >
                                            <div className="result-main">
                                                <div className="result-icon-box">
                                                    {item.type === 'project' ? <Folder size={18} /> : <CheckSquare size={18} />}
                                                </div>
                                                <div className="result-info">
                                                    <span className="result-title">{(item.name || item.title || "Untitled")}</span>
                                                    <span className="result-meta">
                                                        {item.type === 'project' ? 'Project Asset' : `Task in ${item.projectName}`}
                                                    </span>
                                                </div>
                                            </div>
                                            <ArrowRight size={16} className="result-arrow" />
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="no-results">
                                    <Search size={32} opacity={0.1} style={{ marginBottom: '16px' }} />
                                    <p style={{ fontWeight: 600 }}>No assets found for "{query}"</p>
                                    <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>Try a different transmission string.</p>
                                </div>
                            )}
                        </div>

                        <div className="palette-footer">
                            <div className="footer-kb">
                                <button className="kb-btn" onClick={() => handleSelect(query.trim() ? results[selectedIndex] : quickActions[selectedIndex])}>
                                    <kbd>↵</kbd> Select
                                </button>
                                <button className="kb-btn" onClick={() => setSelectedIndex(prev => (prev + 1) % currentTotal)}>
                                    <kbd><ChevronsUpDown size={12} /></kbd> Navigate
                                </button>
                                <div className="kb-hint">
                                    <kbd>Ctrl</kbd> + <kbd>K</kbd> Toggle
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default SearchPalette;
