import { useEffect, useState } from "react";
import { ArrowRight, Clock, AlertTriangle, User } from "lucide-react";
import { useSelector } from "react-redux";
import "./TasksSummary.css";

export default function TasksSummary() {

    const { currentWorkspace } = useSelector((state) => state.workspace);
    const user = { id: 'user_1' }
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (currentWorkspace) {
            setTasks(currentWorkspace.projects.flatMap((project) => project.tasks));
        }
    }, [currentWorkspace]);

    const myTasks = tasks.filter(i => i.assigneeId === user.id);
    const overdueTasks = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'DONE');
    const inProgressIssues = tasks.filter(i => i.status === 'IN_PROGRESS');

    const summaryCards = [
        {
            title: "My Tasks",
            count: myTasks.length,
            icon: User,
            colorMod: "emerald",
            items: myTasks.slice(0, 3)
        },
        {
            title: "Overdue",
            count: overdueTasks.length,
            icon: AlertTriangle,
            colorMod: "red",
            items: overdueTasks.slice(0, 3)
        },
        {
            title: "In Progress",
            count: inProgressIssues.length,
            icon: Clock,
            colorMod: "blue",
            items: inProgressIssues.slice(0, 3)
        }
    ];

    return (
        <div className="tsummary-container">
            {summaryCards.map((card) => (
                <div key={card.title} className="tsummary-card">
                    <div className="tsummary-header">
                        <div className="tsummary-header-row">
                            <div className="tsummary-icon-wrap">
                                <card.icon size={16} color="var(--text-muted)" />
                            </div>
                            <div className="tsummary-title-row">
                                <h3 className="tsummary-title">{card.title}</h3>
                                <span className={`tsummary-count tsummary-count--${card.colorMod}`}>
                                    {card.count}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="tsummary-body">
                        {card.items.length === 0 ? (
                            <p className="tsummary-empty">
                                No {card.title.toLowerCase()}
                            </p>
                        ) : (
                            <div className="tsummary-list">
                                {card.items.map((issue) => (
                                    <div key={issue.id || issue._id} className="tsummary-item">
                                        <h4 className="tsummary-item-title">
                                            {issue.title}
                                        </h4>
                                        <p className="tsummary-item-meta">
                                            {issue.type} • {issue.priority} priority
                                        </p>
                                    </div>
                                ))}
                                {card.count > 3 && (
                                    <button className="tsummary-more">
                                        View {card.count - 3} more <ArrowRight size={12} className="tsummary-more-icon" />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
