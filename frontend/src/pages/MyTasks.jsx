import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, Filter, Clock, Folder, Plus, Trash2, CheckCircle, MoreVertical } from 'lucide-react';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import CreateTaskDialog from '../components/CreateTaskDialog';
import { getMyTasks, updateTask, deleteTask } from '../api/task';
import { useConfirm } from '../hooks/ConfirmProvider';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import './Dashboard.css';

const MyTasks = () => {
    const dispatch = useDispatch();
    const confirm = useConfirm();
    const { user } = useSelector(state => state.auth);
    const { workspaces } = useSelector(state => state.workspace);
    
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortBy, setSortBy] = useState('dueDate');
    const [showCreateTask, setShowCreateTask] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const { data } = await getMyTasks();
            setTasks(data.tasks);
        } catch (error) {
            toast.error("Failed to fetch tasks");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (taskId, currentStatus) => {
        const newStatus = currentStatus === 'done' ? 'todo' : 'done';
        try {
            toast.loading("Updating status...");
            await updateTask(taskId, { status: newStatus });
            toast.dismiss();
            toast.success(`Task marked as ${newStatus}`);
            fetchTasks(); // Refresh list
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.message || "Failed to update status");
        }
    };

    const handleDelete = async (taskId, taskTitle) => {
        const confirmed = await confirm({
            title: 'Delete Task',
            message: `Are you sure you want to delete "${taskTitle}"? This action cannot be undone.`,
            confirmText: 'Delete',
            type: 'danger'
        });

        if (!confirmed) return;

        try {
            toast.loading("Deleting task...");
            await deleteTask(taskId);
            toast.dismiss();
            toast.success("Task deleted successfully");
            fetchTasks(); // Refresh list
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.message || "Failed to delete task");
        }
    };

    const getUserRoleInWorkspace = (workspaceId) => {
        if (!workspaces) return 'member';
        const ws = workspaces.find(w => w._id === workspaceId);
        if (!ws) return 'member';
        const member = ws.members?.find(m => (m.user?._id || m.user) === user?._id);
        return member?.role || 'member';
    };

    const StatusBadge = ({ status }) => {
        const colors = { todo: 'secondary', in_progress: 'info', review: 'warning', done: 'success' };
        return <Badge color={colors[status] || 'primary'}>{status.replace('_', ' ').toUpperCase()}</Badge>;
    };

    const PriorityBadge = ({ priority }) => {
        const colors = { low: 'success', medium: 'info', high: 'warning', urgent: 'danger' };
        return <Badge color={colors[priority] || 'primary'}>{priority.toUpperCase()}</Badge>;
    };

    const getProcessedTasks = () => {
        let processed = [...tasks];
        
        if (filterStatus !== 'all') {
            processed = processed.filter(t => t.status === filterStatus);
        }

        processed.sort((a, b) => {
            if (sortBy === 'dueDate') {
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            }
            if (sortBy === 'priority') {
                const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };
                return (priorityWeight[b.priority || 'medium'] || 0) - (priorityWeight[a.priority || 'medium'] || 0);
            }
            if (sortBy === 'title') {
                return (a.title || "").localeCompare(b.title || "");
            }
            return 0;
        });

        return processed;
    };

    const processedTasks = getProcessedTasks();

    return (
        <div className="dashboard">
            <header className="dashboard__header">
                <div>
                    <h1 className="dashboard__title">My Tasks</h1>
                    <p className="dashboard__subtitle">Personal tasks and assignments across all workspaces.</p>
                </div>
                <div className="dashboard__header-actions" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-secondary)' }}>Status:</span>
                        <Select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            options={[
                                { value: 'all', label: 'All Tasks' },
                                { value: 'todo', label: 'To Do' },
                                { value: 'in_progress', label: 'In Progress' },
                                { value: 'review', label: 'Review' },
                                { value: 'done', label: 'Completed' }
                            ]}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-secondary)' }}>Sort:</span>
                        <Select 
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            options={[
                                { value: 'dueDate', label: 'Due Date' },
                                { value: 'priority', label: 'Priority' },
                                { value: 'title', label: 'Title' }
                            ]}
                        />
                    </div>
                    <Button 
                        variant="primary" 
                        leftIcon={<Plus size={18} />} 
                        onClick={() => setShowCreateTask(true)}
                        style={{ height: '40px', paddingLeft: '16px', paddingRight: '16px' }}
                    >
                        New Task
                    </Button>
                </div>
            </header>

            <div className="dashboard-panels" style={{ display: 'block' }}>
                {loading ? (
                    <div className="placeholder-card shimmer" style={{ padding: '40px', textAlign: 'center' }}>
                        Loading tasks...
                    </div>
                ) : processedTasks.length === 0 ? (
                    <div className="profile-card" style={{ padding: '40px' }}>
                        <EmptyState 
                            illustration={<CheckSquare size={48} color="var(--color-primary-muted)" />}
                            title={filterStatus === 'all' ? "No Tasks Assigned" : "No Tasks Found"}
                            description={filterStatus === 'all' ? "You currently have no pending tasks across your workspaces." : "No tasks match your current filter."}
                            action={filterStatus !== 'all' ? { label: "Clear Filters", onClick: () => setFilterStatus('all') } : undefined}
                        />
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
                        <AnimatePresence>
                            {processedTasks.map(task => (
                                <motion.div 
                                    key={task._id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    whileHover={{ y: -4, boxShadow: 'var(--shadow-md)', borderColor: 'var(--color-primary-muted)' }}
                                    transition={{ duration: 0.2 }}
                                    className="profile-card" 
                                    style={{ padding: '24px', backgroundColor: 'var(--color-surface-2)', display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid transparent', cursor: 'pointer' }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <h3 style={{ fontSize: '16px', fontWeight: '800', lineHeight: 1.3, marginBottom: '4px' }}>{task.title}</h3>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <StatusBadge status={task.status.toLowerCase()} />
                                                <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{task.workspace?.name}</span>
                                            </div>
                                        </div>
                                        
                                        {/* Action Buttons for Admins/Owners */}
                                        {['admin', 'owner'].includes(getUserRoleInWorkspace(task.workspace?._id)) && (
                                            <div style={{ display: 'flex', gap: '4px' }} onClick={e => e.stopPropagation()}>
                                                <button 
                                                    onClick={() => handleToggleStatus(task._id, task.status.toLowerCase())}
                                                    className="action-icon-btn"
                                                    title={task.status.toLowerCase() === 'done' ? "Mark as To Do" : "Mark as Done"}
                                                    style={{ color: task.status.toLowerCase() === 'done' ? 'var(--color-success)' : 'var(--color-text-muted)' }}
                                                >
                                                    <CheckCircle size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(task._id, task.title)}
                                                    className="action-icon-btn action-icon-btn--danger"
                                                    title="Delete Task"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <p 
                                        style={{ 
                                            fontSize: '13px', 
                                            color: 'var(--color-text-secondary)', 
                                            display: '-webkit-box', 
                                            WebkitLineClamp: 3, 
                                            WebkitBoxOrient: 'vertical', 
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}
                                        title={task.description}
                                    >
                                        {task.description || "No description provided."}
                                    </p>
                                    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid var(--color-border)', paddingTop: '16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                                            <Folder size={14} />
                                            <span>
                                                {task.project?.name || 'Unknown Project'} 
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                <PriorityBadge priority={task.priority || 'medium'} />
                                                {task.dueDate && (
                                                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: new Date(task.dueDate) < new Date() && task.status !== 'done' ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                                                        <Clock size={12} />
                                                        {format(new Date(task.dueDate), 'MMM d, yyyy')}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
            {showCreateTask && (
                <CreateTaskDialog 
                    showCreateTask={showCreateTask} 
                    setShowCreateTask={setShowCreateTask} 
                    projectId={null}
                    onTaskCreated={fetchTasks}
                />
            )}
        </div>
    );
};

export default MyTasks;
