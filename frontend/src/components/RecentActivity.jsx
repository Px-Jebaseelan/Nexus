import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Clock, CheckCircle2, MessageSquare, Plus, Activity } from "lucide-react";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import Avatar from "./ui/Avatar";
import Badge from "./ui/Badge";
import { getWorkspaceActivity } from "../api/workspace";
import { formatRelativeTime } from "../utils/formatDate";
import "./RecentActivity.css";

const RecentActivity = () => {
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        const fetchActivity = async () => {
            if (!currentWorkspace?._id) return;
            try {
                const res = await getWorkspaceActivity(currentWorkspace._id);
                setActivities(res.data?.activities || []);
            } catch (error) {
                console.error("Failed to fetch activity logs", error);
            }
        };
        fetchActivity();
    }, [currentWorkspace]);

    return (
        <div className="activity-card">
            <div className="activity-card-header">
                <div className="header-left">
                    <Activity size={20} className="header-icon" />
                    <h2 className="activity-card-title">Recent Activity</h2>
                </div>
                <Badge color="primary" variant="count">{activities.length}</Badge>
            </div>

            <div className="activity-list">
                {activities.length === 0 ? (
                    <div className="activity-empty">
                        <Clock size={32} opacity={0.2} />
                        <p>No recent activity found</p>
                    </div>
                ) : (
                    activities.map((activity, i) => (
                        <motion.div 
                            key={activity._id || i}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="activity-row"
                        >
                            <Avatar name={activity.user?.name} size="sm" />
                            <div className="activity-row-content">
                                <p className="activity-text">
                                    <span className="actor-name">{activity.user?.name || 'Unknown User'}</span>
                                    {` ${activity.action} `}
                                    <span className="entity-name">{activity.entityName || activity.entity}</span>
                                </p>
                                <span className="activity-timestamp">
                                    {formatRelativeTime(activity.createdAt || new Date())}
                                </span>
                            </div>
                            <div className={`status-indicator status--done`} />
                        </motion.div>
                    ))
                )}
            </div>
            
            <button className="view-all-activity" onClick={() => toast.error("Full audit log requires Enterprise tier.")}>
                View Full Audit Log
            </button>
        </div>
    );
};

export default RecentActivity;
