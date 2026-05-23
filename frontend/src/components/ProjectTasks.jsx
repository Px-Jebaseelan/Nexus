import { format } from "date-fns";
import toast from "react-hot-toast";
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateTask as updateTaskApi, deleteTask as deleteTaskApi } from "../api/task";
import { Bug, CalendarIcon, GitCommit, MessageSquare, Square, Trash, Zap, ChevronRight, User as UserIcon, Filter, Layers, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useConfirm } from "../hooks/ConfirmProvider";
import "./ProjectTasks.css";


const ProjectTasks = ({ tasks, onTasksChange }) => {
    const navigate = useNavigate();
    const confirm = useConfirm();
    
    const { user } = useSelector(state => state.auth);
    const { currentWorkspace } = useSelector(state => state.workspace);
    
    const member = currentWorkspace?.members?.find(m => 
        (m.user?._id || m.user) === (user?._id || user?.id)
    );
    const isAdminOrOwner = ['owner', 'admin'].includes(member?.role);

    const [selectedTasks, setSelectedTasks] = useState([]);
    const [isFilterOpen, setIsFilterOpen] = useState(true);

    const [filters, setFilters] = useState({
        status: "",
        type: "",
        priority: "",
        assignee: "",
    });

    const assigneeList = useMemo(
        () => Array.from(new Set(tasks.map((t) => t.assignee?.name).filter(Boolean))),
        [tasks]
    );

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const { status, type, priority, assignee } = filters;
            return (
                (!status || task.status === status) &&
                (!type || task.type === type) &&
                (!priority || task.priority === priority) &&
                (!assignee || task.assignee?.name === assignee)
            );
        });
    }, [filters, tasks]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            toast.loading("Updating status...");
            await updateTaskApi(taskId, { status: newStatus });
            toast.dismiss();
            toast.success("Task status updated");
            if (onTasksChange) onTasksChange();
        } catch (error) {
            toast.dismiss();
            toast.error(error?.response?.data?.message || error.message);
        }
    };

    const handleDelete = async () => {
        try {
            const confirmed = await confirm({
                title: 'Delete Tasks',
                message: `Are you sure you want to delete ${selectedTasks.length} selected task${selectedTasks.length > 1 ? 's' : ''}? This action is permanent and cannot be undone.`,
                confirmText: 'Delete Forever',
                type: 'danger'
            });
            if (!confirmed) return;
            toast.loading("Deleting tasks...");
            await Promise.all(selectedTasks.map(id => deleteTaskApi(id)));
            toast.dismiss();
            toast.success("Tasks deleted");
            setSelectedTasks([]);
            if (onTasksChange) onTasksChange();
        } catch (error) {
            toast.dismiss();
            toast.error(error?.response?.data?.message || error.message);
        }
    };

    return (
        <div className="ptasks-container">
            {/* Action Bar */}
            <div className="ptasks-action-bar">
                <div className="ptasks-actions">
                    <button 
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`ptasks-btn ${isFilterOpen ? 'ptasks-btn--active' : ''}`}
                    >
                        <Filter size={16} />
                        Filters
                    </button>
                    {selectedTasks.length > 0 && isAdminOrOwner && (
                        <button 
                            onClick={handleDelete}
                            className="ptasks-btn ptasks-btn--danger"
                        >
                            <Trash size={16} />
                            Delete ({selectedTasks.length})
                        </button>
                    )}
                </div>
            </div>

            {/* Filters Section */}
            <AnimatePresence>
                {isFilterOpen && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="ptasks-filters-wrapper"
                    >
                        <div className="ptasks-filters">
                            {["status", "type", "priority", "assignee"].map((name) => {
                                const options = {
                                    status: [
                                        { label: "All Statuses", value: "" },
                                        { label: "To Do", value: "todo" },
                                        { label: "In Progress", value: "in-progress" },
                                        { label: "Review", value: "in-review" },
                                        { label: "Done", value: "done" },
                                    ],
                                    type: [
                                        { label: "All Types", value: "" },
                                        { label: "Task", value: "TASK" },
                                        { label: "Bug", value: "BUG" },
                                        { label: "Feature", value: "FEATURE" },
                                        { label: "Improvement", value: "IMPROVEMENT" },
                                        { label: "Other", value: "OTHER" },
                                    ],
                                    priority: [
                                        { label: "All Priorities", value: "" },
                                        { label: "Low", value: "LOW" },
                                        { label: "Medium", value: "MEDIUM" },
                                        { label: "High", value: "HIGH" },
                                    ],
                                    assignee: [
                                        { label: "All Assignees", value: "" },
                                        ...assigneeList.map((n) => ({ label: n, value: n })),
                                    ],
                                };
                                return (
                                    <div key={name} className="ptasks-filter-group">
                                        <label className="ptasks-filter-label">{name}</label>
                                        <select 
                                            name={name} 
                                            onChange={handleFilterChange} 
                                            value={filters[name]}
                                            className="ptasks-select"
                                        >
                                            {options[name].map((opt, idx) => (
                                                <option key={idx} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tasks List */}
            <div className="ptasks-list">
                {filteredTasks.length > 0 ? (
                    filteredTasks.map((task, idx) => {
                        const iconMap = { BUG: Bug, FEATURE: Zap, TASK: Square, IMPROVEMENT: GitCommit, OTHER: MessageSquare };
                        const TypeIcon = iconMap[task.type] || MessageSquare;
                        const taskStatus = (task.status || 'TODO').toLowerCase();
                        const taskPriority = (task.priority || 'MEDIUM').toLowerCase();
                        const taskType = (task.type || 'OTHER').toLowerCase();

                        return (
                                <motion.div 
                                    key={task.id || task._id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="ptasks-card"
                                    onClick={() => navigate(`/tasks?projectId=${task.projectId || task.project}&taskId=${task.id || task._id}`)}
                                >
                                    {/* Multi-select */}
                                    <div className="ptasks-checkbox-wrap" onClick={e => e.stopPropagation()}>
                                        <input 
                                            type="checkbox" 
                                            className="ptasks-checkbox" 
                                            onChange={() => selectedTasks.includes(task.id || task._id) ? setSelectedTasks(selectedTasks.filter((i) => i !== (task.id || task._id))) : setSelectedTasks((prev) => [...prev, (task.id || task._id)])} 
                                            checked={selectedTasks.includes(task.id || task._id)} 
                                        />
                                    </div>

                                    {/* Task Type Icon */}
                                    <div className={`ptasks-icon ptasks-type--${taskType}`}>
                                        <TypeIcon size={20} />
                                    </div>

                                    {/* Main Info */}
                                    <div className="ptasks-info">
                                        <div className="ptasks-title-row">
                                            <h3 className="ptasks-title">{task.title}</h3>
                                            <span className={`ptasks-status-badge ptasks-status--${taskStatus}`}>
                                                {taskStatus.replace('_', ' ')}
                                            </span>
                                        </div>
                                        <div className="ptasks-meta">
                                            <div className="ptasks-meta-item">
                                                <Layers size={12} />
                                                <span className={`ptasks-type-text ptasks-type--${taskType}`}>{task.type}</span>
                                            </div>
                                            <div className={`ptasks-meta-item ptasks-priority--${taskPriority}`}>
                                                <span className="ptasks-priority-dot" />
                                                <span>{taskPriority}</span>
                                            </div>
                                            {task.due_date && (
                                                <div className="ptasks-meta-item">
                                                    <Clock size={12} />
                                                    <span>{format(new Date(task.due_date), "MMM dd")}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Right Side: Assignee & Status Toggle */}
                                    <div className="ptasks-right" onClick={e => e.stopPropagation()}>
                                    {/* Assignee */}
                                    <div className="ptasks-assignee">
                                        <div className="ptasks-assignee-avatar-wrap">
                                            {task.assignee?.image || task.assignee?.avatar ? (
                                                <img src={task.assignee?.image || task.assignee?.avatar} className="ptasks-assignee-avatar" alt="" />
                                            ) : (
                                                <div className="ptasks-assignee-avatar ptasks-assignee-initials">
                                                    {task.assignee?.name?.[0] || "?"}
                                                </div>
                                            )}
                                            <div className="ptasks-assignee-status" />
                                        </div>
                                        <span className="ptasks-assignee-name">{task.assignee?.name || "Unassigned"}</span>
                                    </div>

                                    {/* Status Quick Switch (Restricted to Admins/Owners) */}
                                    {isAdminOrOwner ? (
                                        <select 
                                            value={taskStatus}
                                            onChange={(e) => handleStatusChange(task.id || task._id, e.target.value)}
                                            className="ptasks-status-select"
                                        >
                                            <option value="todo">To Do</option>
                                            <option value="in-progress">In Progress</option>
                                            <option value="in-review">Review</option>
                                            <option value="done">Done</option>
                                        </select>
                                    ) : (
                                        <div className="ptasks-status-static">
                                            <span className={`ptasks-status-badge ptasks-status--${taskStatus}`}>
                                                {taskStatus.replace('_', ' ')}
                                            </span>
                                        </div>
                                    )}

                                    <div className="ptasks-chevron">
                                        <ChevronRight size={18} />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })
                ) : (
                    <div className="ptasks-empty">
                        <div className="ptasks-empty-icon">
                            <Layers size={32} />
                        </div>
                        <p className="ptasks-empty-title">No tasks found</p>
                        <p className="ptasks-empty-subtitle">Try adjusting your filters or search query.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectTasks;