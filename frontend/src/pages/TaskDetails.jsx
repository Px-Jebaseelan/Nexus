import { format } from "date-fns";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { 
    Calendar, 
    MessageCircle, 
    ArrowLeft, 
    Send, 
    Clock, 
    Tag, 
    Shield, 
    Zap,
    CheckCircle2
} from "lucide-react";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Avatar from "../components/ui/Avatar";
import ProgressBar from "../components/ui/ProgressBar";
import Spinner from "../components/ui/Spinner";
import { getTask, addComment } from "../api/task";
import { getProject } from "../api/project";
import "./TaskDetails.css";

const TaskDetails = () => {
    const [searchParams] = useSearchParams();
    const projectId = searchParams.get("projectId");
    const taskId = searchParams.get("taskId");

    const { user } = useSelector((state) => state.auth);
    const { currentWorkspace } = useSelector((state) => state.workspace);
    
    const [task, setTask] = useState(null);
    const [project, setProject] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchTaskDetails = async () => {
        setLoading(true);
        if (!taskId) {
            setLoading(false);
            return;
        }

        try {
            const taskRes = await getTask(taskId);
            if (taskRes.data?.task) {
                setTask(taskRes.data.task);
                setComments(taskRes.data.task.comments || []);
                
                // Then fetch project context
                const projId = projectId || taskRes.data.task.project;
                if (projId) {
                    const projRes = await getProject(projId);
                    if (projRes.data?.project) {
                        setProject(projRes.data.project);
                    }
                }
            }
        } catch (err) {
            console.error("Failed to load task details:", err);
            toast.error("Failed to load task details");
        } finally {
            setLoading(false);
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        toast.loading("Posting comment...");
        try {
            const { data } = await addComment(taskId, newComment);
            if (data?.success) {
                setComments(data.comments);
            }
            setNewComment("");
            toast.dismiss();
            toast.success("Comment posted");
        } catch (error) {
            toast.dismiss();
            toast.error(error.response?.data?.message || "Failed to post comment");
        }
    };

    useEffect(() => { fetchTaskDetails(); }, [taskId]);

    if (loading) return <Spinner variant="overlay" label="Analyzing task data..." />;
    if (!task) return <div className="project-detail-page">Task not found.</div>;

    const status = task.status?.toLowerCase() || 'todo';
    const priority = task.priority?.toLowerCase() || 'medium';
    const type = task.type?.toLowerCase() || 'task';

    return (
        <div className="task-detail-page">
            {/* Left: Discussion */}
            <div className="td-left">
                <div className="td-chat-card">
                    <header className="td-chat-header">
                        <h2 className="td-chat-title">
                            <MessageCircle size={20} /> Discussion
                            <span className="td-chat-count">{comments.length}</span>
                        </h2>
                    </header>

                    <div className="td-comments-list custom-scrollbar">
                        {comments.length > 0 ? (
                            comments.map((comment) => (
                                <div key={comment._id} className={`td-comment ${comment.user?._id === user?._id ? "td-comment--own" : "td-comment--other"}`} >
                                    <div className="td-comment-header">
                                        <Avatar name={comment.user?.name} src={comment.user?.avatar} size="xs" />
                                        <span className="td-comment-author">{comment.user?.name}</span>
                                        <span className="td-comment-time">
                                            {format(new Date(comment.createdAt), "HH:mm")}
                                        </span>
                                    </div>
                                    <p className="td-comment-content">{comment.text}</p>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '64px', color: 'var(--color-text-muted)' }}>
                                <MessageCircle size={48} opacity={0.2} style={{ margin: '0 auto 16px' }} />
                                <p>No comments yet. Start the conversation!</p>
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleAddComment} className="td-chat-input-area">
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Share an update or ask a question..."
                            className="td-chat-textarea"
                            rows={3}
                        />
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button 
                                variant="primary" 
                                type="submit" 
                                disabled={!newComment.trim()}
                                leftIcon={<Send size={16} />}
                            >
                                Post Comment
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Right: Task Details */}
            <aside className="td-right">
                <div className="td-info-card">
                    <h1 className="td-task-title">{task.title}</h1>
                    
                    <div className="td-task-badges">
                        <Badge color={status === 'done' ? 'success' : 'info'} size="sm" variant="status">
                            {status.replace("_", " ")}
                        </Badge>
                        <Badge color="primary" size="sm">
                            {type}
                        </Badge>
                        <Badge color={priority === 'critical' ? 'danger' : 'warning'} size="sm">
                            {priority}
                        </Badge>
                    </div>

                    {task.description && (
                        <p className="td-task-desc">{task.description}</p>
                    )}

                    <div className="td-props-list">
                        <div className="td-prop">
                            <span className="td-prop-label">Assignee</span>
                            <div className="td-assignee">
                                <Avatar name={task.assignee?.name} src={task.assignee?.avatar} size="xs" />
                                <span className="td-assignee-name">{task.assignee?.name || "Unassigned"}</span>
                            </div>
                        </div>
                        <div className="td-prop">
                            <span className="td-prop-label">Due Date</span>
                            <div className="td-date">
                                <Calendar size={16} />
                                <span>{task.due_date ? format(new Date(task.due_date), "MMM d, yyyy") : "No date"}</span>
                            </div>
                        </div>
                        <div className="td-prop">
                            <span className="td-prop-label">Created</span>
                            <div className="td-date">
                                <Clock size={16} />
                                <span>{format(new Date(), "MMM d, yyyy")}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {project && (
                    <div className="td-proj-card">
                        <p className="td-proj-kicker">Project Context</p>
                        <h2 className="td-proj-title">{project.name}</h2>
                        <p className="td-proj-started">Launched {format(new Date(project.start_date || new Date()), "MMMM yyyy")}</p>
                        
                        <div style={{ marginTop: '24px' }}>
                            <div className="td-proj-prog-row">
                                <span>Completion</span>
                                <span>{project.progress || 0}%</span>
                            </div>
                            <ProgressBar value={project.progress || 0} size="sm" animated />
                        </div>

                        <div style={{ marginTop: '24px', display: 'flex', gap: '8px' }}>
                            <Link to={`/projects/${project._id || project.id}`} style={{ width: '100%' }}>
                                <Button variant="outline" fullWidth>View Project</Button>
                            </Link>
                        </div>
                    </div>
                )}
            </aside>
        </div>
    );
};

export default TaskDetails;
