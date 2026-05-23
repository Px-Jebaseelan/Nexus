import { useEffect, useState } from 'react';
import { CheckSquareIcon, ChevronDownIcon, ChevronRightIcon } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import "./MyTasksSidebar.css";

function MyTasksSidebar() {

    const user = { id: 'user_1' }

    const { currentWorkspace } = useSelector((state) => state.workspace);
    const [showMyTasks, setShowMyTasks] = useState(false);
    const [myTasks, setMyTasks] = useState([]);

    const toggleMyTasks = () => setShowMyTasks(prev => !prev);

    const getTaskStatusMod = (status) => {
        switch (status) {
            case 'DONE': return 'done';
            case 'IN_PROGRESS': return 'progress';
            case 'TODO': return 'todo';
            default: return 'other';
        }
    };

    const fetchUserTasks = () => {
        const userId = user?.id || '';
        if (!userId || !currentWorkspace) return;
        const currentWorkspaceTasks = currentWorkspace.projects.flatMap((project) => {
            return project.tasks.filter((task) => task?.assignee?.id === userId);
        });

        setMyTasks(currentWorkspaceTasks);
    }

    useEffect(() => {
        fetchUserTasks()
    }, [currentWorkspace])

    return (
        <div className="mtasks-container">
            <div onClick={toggleMyTasks} className="mtasks-btn" >
                <div className="mtasks-left">
                    <CheckSquareIcon size={16} className="mtasks-icon" />
                    <h3 className="mtasks-title">My Tasks</h3>
                    <span className="mtasks-count">
                        {myTasks.length}
                    </span>
                </div>
                {showMyTasks ? (
                    <ChevronDownIcon size={16} className="mtasks-icon" />
                ) : (
                    <ChevronRightIcon size={16} className="mtasks-icon" />
                )}
            </div>

            {showMyTasks && (
                <div className="mtasks-list-wrap">
                    <div className="mtasks-list">
                        {myTasks.length === 0 ? (
                            <div className="mtasks-empty">
                                No tasks assigned
                            </div>
                        ) : (
                            myTasks.map((task, index) => (
                                <Link key={index} to={`/tasks?projectId=${task.projectId}&taskId=${task.id}`} className="mtasks-item" >
                                    <div className={`mtasks-dot mtasks-dot--${getTaskStatusMod(task.status)}`} />
                                    <div className="mtasks-info">
                                        <p className="mtasks-name">
                                            {task.title}
                                        </p>
                                        <p className="mtasks-status">
                                            {task.status.replace('_', ' ').toLowerCase()}
                                        </p>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default MyTasksSidebar;
