import { useState, useRef, useEffect } from "react";
import { Calendar as CalendarIcon, CheckSquare, AlignLeft, Flag, User, Layers, ChevronDown } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./ui/Modal";
import Input from "./ui/Input";
import Button from "./ui/Button";
import Avatar from "./ui/Avatar";
import { fetchWorkspace } from "../features/workspaceSlice";
import { createTask } from "../api/task";
import toast from "react-hot-toast";
import "./CreateTaskDialog.css";

const CreateTaskDialog = ({ showCreateTask, setShowCreateTask, projectId, onTaskCreated }) => {
    const dispatch = useDispatch();
    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAssigneeDropdownOpen, setIsAssigneeDropdownOpen] = useState(false);
    const assigneeDropdownRef = useRef(null);

    const [formData, setFormData] = useState({
        projectId: projectId || "",
        title: "",
        description: "",
        type: "TASK",
        status: "TODO",
        priority: "MEDIUM",
        assigneeId: "",
        due_date: "",
    });

    // Ensure workspace data (members/projects) is loaded
    useEffect(() => {
        if (showCreateTask && currentWorkspace?._id) {
            // Check if projects are strings (unpopulated) or missing
            const needsPopulate = !currentWorkspace.projects || 
                                  currentWorkspace.projects.length === 0 || 
                                  (currentWorkspace.projects.length > 0 && typeof currentWorkspace.projects[0] === 'string');
            const needsMembers = !currentWorkspace.members || currentWorkspace.members.length === 0;

            if (needsPopulate || needsMembers) {
                dispatch(fetchWorkspace(currentWorkspace._id));
            }
        }
    }, [showCreateTask, currentWorkspace?._id, dispatch]);

    // Handle click outside to close custom assignee dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (assigneeDropdownRef.current && !assigneeDropdownRef.current.contains(event.target)) {
                setIsAssigneeDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Filter projects to show only ongoing ones
    const ongoingProjects = currentWorkspace?.projects?.filter(
        p => p && typeof p === 'object' && ['active', 'on-hold'].includes(p.status?.toLowerCase())
    ) || [];

    // Dynamically get team members
    const selectedProject = currentWorkspace?.projects?.find(
        (p) => p && typeof p === 'object' && (p.id === formData.projectId || p._id === formData.projectId)
    );

    let teammates = [];
    if (formData.projectId && selectedProject) {
        // Restricted to project members as requested
        teammates = selectedProject.members || [];
    } else if (currentWorkspace?.members) {
        // Fallback to workspace members if no project selected
        teammates = currentWorkspace.members.map(m => m.user).filter(Boolean);
    }

    const selectedAssignee = teammates.find(m => m && (m._id || m.id) === formData.assigneeId);

    const handleProjectChange = (newProjectId) => {
        const newProject = currentWorkspace?.projects?.find(p => p._id === newProjectId || p.id === newProjectId);
        let updatedAssigneeId = formData.assigneeId;

        // If an assignee is already selected, check if they are in the new project
        if (updatedAssigneeId && newProject) {
            const isMemberOfNewProject = newProject.members?.some(m => (m._id || m.id || m) === updatedAssigneeId);
            if (!isMemberOfNewProject) {
                updatedAssigneeId = ""; // Reset if they are not in the project
            }
        } else if (!newProject) {
            // No project selected? Logic follows your request, but usually we keep it or reset it based on preference
            // We'll keep it so it shows in the "all workspace members" list
        }

        setFormData({ ...formData, projectId: newProjectId, assigneeId: updatedAssigneeId });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.projectId) {
            toast.error("Please select a project");
            return;
        }

        setIsSubmitting(true);
        try {
            const mappedPayload = {
                title: formData.title,
                description: formData.description,
                status: formData.status.toLowerCase().replace('_', '-'),
                priority: formData.priority.toLowerCase(),
                assignee: formData.assigneeId || null,
                dueDate: formData.due_date || null,
                tags: [formData.type],
            };
            
            await createTask(formData.projectId, mappedPayload);
            toast.success("Task created successfully!");
            setShowCreateTask(false);
            if (onTaskCreated) onTaskCreated();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to create task");
        } finally {
            setIsSubmitting(false);
        }
    };

    const typeOptions = ['TASK', 'BUG', 'FEATURE', 'IMPROVEMENT'];
    const priorityOptions = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

    return (
        <Modal
            isOpen={showCreateTask}
            onClose={() => setShowCreateTask(false)}
            title="Create New Task"
            size="md"
            closeOnOverlayClick={false}
        >
            <form onSubmit={handleSubmit} className="create-task-form">
                <div className="task-form-sections">
                    <div className="task-main-info">
                        {!projectId && (
                            <div className="meta-select-group" style={{ marginBottom: '20px' }}>
                                <label className="meta-label">Select Project</label>
                                <div className="assignee-picker">
                                    <Layers size={16} className="picker-icon" />
                                    <select 
                                        value={formData.projectId} 
                                        onChange={(e) => handleProjectChange(e.target.value)}
                                        className="picker-select"
                                        required
                                    >
                                        <option value="">Select an ongoing project...</option>
                                        {ongoingProjects.map((proj) => (
                                            <option key={proj._id || proj.id} value={proj._id || proj.id}>
                                                {proj.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        )}
                        <Input
                            label="Task Title"
                            placeholder="What needs to be done?"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            fullWidth
                            autoFocus
                        />
                        <Input
                            label="Description"
                            placeholder="Add more details..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            multiline
                            rows={3}
                            fullWidth
                        />
                    </div>

                    <div className="task-meta-grid">
                        <div className="meta-select-group">
                            <label className="meta-label">Task Type</label>
                            <div className="type-pill-row">
                                {typeOptions.map(opt => (
                                    <button 
                                        key={opt}
                                        type="button"
                                        className={`type-pill ${formData.type === opt ? 'pill--active' : ''}`}
                                        onClick={() => setFormData({...formData, type: opt})}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="meta-select-group">
                            <label className="meta-label">Priority</label>
                            <div className="priority-pill-row">
                                {priorityOptions.map(opt => (
                                    <button 
                                        key={opt}
                                        type="button"
                                        className={`priority-pill pill--${opt.toLowerCase()} ${formData.priority === opt ? 'pill--active' : ''}`}
                                        onClick={() => setFormData({...formData, priority: opt})}
                                    >
                                        <Flag size={10} />
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="task-assignment-grid">
                        <div className="assignee-select-section">
                            <label className="meta-label">Assignee</label>
                            <div className="assignee-picker-custom" ref={assigneeDropdownRef}>
                                <button
                                    type="button"
                                    className="assignee-trigger"
                                    onClick={() => setIsAssigneeDropdownOpen(!isAssigneeDropdownOpen)}
                                >
                                    {selectedAssignee ? (
                                        <>
                                            <Avatar 
                                                src={selectedAssignee.avatar || selectedAssignee.profileImage} 
                                                name={selectedAssignee.name} 
                                                size="xs" 
                                                showInitials 
                                            />
                                            <span>{selectedAssignee.name}</span>
                                        </>
                                    ) : (
                                        <>
                                            <User size={16} className="picker-icon-static" />
                                            <span>Unassigned</span>
                                        </>
                                    )}
                                    <ChevronDown size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />
                                </button>

                                <AnimatePresence>
                                    {isAssigneeDropdownOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="assignee-dropdown-menu"
                                        >
                                            <button
                                                type="button"
                                                className={`assignee-dropdown-item assignee-dropdown-item--unassigned ${!formData.assigneeId ? 'assignee-dropdown-item--selected' : ''}`}
                                                onClick={() => { setFormData({ ...formData, assigneeId: "" }); setIsAssigneeDropdownOpen(false); }}
                                            >
                                                <User size={14} />
                                                Unassigned
                                            </button>
                                            {teammates.map((member) => (
                                                <button
                                                    key={member._id || member.id}
                                                    type="button"
                                                    className={`assignee-dropdown-item ${(member._id || member.id) === formData.assigneeId ? 'assignee-dropdown-item--selected' : ''}`}
                                                    onClick={() => { setFormData({ ...formData, assigneeId: member._id || member.id }); setIsAssigneeDropdownOpen(false); }}
                                                >
                                                    <Avatar 
                                                        src={member.avatar || member.profileImage} 
                                                        name={member.name} 
                                                        size="xs" 
                                                        showInitials 
                                                    />
                                                    {member.name || member.email || 'Unknown User'}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        <div className="due-date-section">
                            <label className="meta-label">Due Date</label>
                            <div className="date-picker-wrap">
                                <CalendarIcon size={16} className="picker-icon" />
                                <input 
                                    type="date" 
                                    value={formData.due_date} 
                                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} 
                                    className="picker-input"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {!formData.projectId && !projectId && (
                    <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '8px' }}>
                        * A project must be selected to create the task.
                    </p>
                )}

                <div className="task-form-footer">
                    <Button variant="outline" type="button" onClick={() => setShowCreateTask(false)}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" disabled={isSubmitting || (!projectId && !formData.projectId)}>
                        {isSubmitting ? "Creating..." : "Create Task"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default CreateTaskDialog;
