import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { CheckCircle, Clock, AlertTriangle, Users, ArrowRightIcon } from "lucide-react";
import "./ProjectAnalytics.css";

// Colors for charts and priorities
const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const ProjectAnalytics = ({ project, tasks }) => {
    const { stats, statusData, typeData, priorityData } = useMemo(() => {
        const now = new Date();
        const total = tasks.length;

        const stats = {
            total,
            completed: 0,
            inProgress: 0,
            todo: 0,
            overdue: 0,
        };

        const statusMap = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
        const typeMap = { TASK: 0, BUG: 0, FEATURE: 0, IMPROVEMENT: 0, OTHER: 0 };
        const priorityMap = { LOW: 0, MEDIUM: 0, HIGH: 0 };

        tasks.forEach((t) => {
            if (t.status === "DONE") stats.completed++;
            if (t.status === "IN_PROGRESS") stats.inProgress++;
            if (t.status === "TODO") stats.todo++;
            if (new Date(t.due_date) < now && t.status !== "DONE") stats.overdue++;

            if (statusMap[t.status] !== undefined) statusMap[t.status]++;
            if (typeMap[t.type] !== undefined) typeMap[t.type]++;
            if (priorityMap[t.priority] !== undefined) priorityMap[t.priority]++;
        });

        return {
            stats,
            statusData: Object.entries(statusMap).map(([k, v]) => ({ name: k.replace("_", " "), value: v })),
            typeData: Object.entries(typeMap).filter(([_, v]) => v > 0).map(([k, v]) => ({ name: k, value: v })),
            priorityData: Object.entries(priorityMap).map(([k, v]) => ({
                name: k,
                value: v,
                percentage: total > 0 ? Math.round((v / total) * 100) : 0,
            })),
        };
    }, [tasks]);

    const completionRate = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

    const metrics = [
        {
            key: "completion",
            label: "Completion Rate",
            value: `${completionRate}%`,
            icon: CheckCircle,
        },
        {
            key: "active",
            label: "Active Tasks",
            value: stats.inProgress,
            icon: Clock,
        },
        {
            key: "overdue",
            label: "Overdue Tasks",
            value: stats.overdue,
            icon: AlertTriangle,
        },
        {
            key: "team",
            label: "Team Size",
            value: project?.members?.length || 0,
            icon: Users,
        },
    ];

    return (
        <div className="panalytics-container">
            {/* Metrics */}
            <div className="panalytics-grid">
                {metrics.map((m, i) => (
                    <div key={i} className={`panalytics-card panalytics-metric panalytics-metric--${m.key}`}>
                        <div>
                            <p className="panalytics-metric-label">{m.label}</p>
                            <p className="panalytics-metric-value">{m.value}</p>
                        </div>
                        <div className="panalytics-icon-wrap">
                            <m.icon size={20} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="panalytics-charts">
                {/* Tasks by Status */}
                <div className="panalytics-card">
                    <h2 className="panalytics-chart-title">Tasks by Status</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={statusData}>
                            <XAxis
                                dataKey="name"
                                tick={{ fill: "#9ca3af", fontSize: 12 }}
                                axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
                                tickLine={false}
                            />
                            <YAxis 
                                tick={{ fill: "#9ca3af", fontSize: 12 }} 
                                axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }} 
                                tickLine={false}
                            />
                            <Bar dataKey="value" fill="var(--brand)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Tasks by Type */}
                <div className="panalytics-card">
                    <h2 className="panalytics-chart-title">Tasks by Type</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={typeData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label={({ name, value }) => `${name}: ${value}`}
                            >
                                {typeData.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Priority Breakdown */}
            <div className="panalytics-card">
                <h2 className="panalytics-chart-title">Tasks by Priority</h2>
                <div className="panalytics-priority-list">
                    {priorityData.map((p) => (
                        <div key={p.name} className={`panalytics-pitem panalytics-pitem--${p.name.toLowerCase()}`}>
                            <div className="panalytics-prow">
                                <div className="panalytics-pname">
                                    <ArrowRightIcon size={14} />
                                    <span>{p.name.toLowerCase()}</span>
                                </div>
                                <div className="panalytics-pstats">
                                    <span className="panalytics-pcount">{p.value} tasks</span>
                                    <span className="panalytics-ppct">{p.percentage}%</span>
                                </div>
                            </div>
                            <div className="panalytics-pbar-wrap">
                                <div
                                    className="panalytics-pbar"
                                    style={{ "--progress": `${p.percentage}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProjectAnalytics;
