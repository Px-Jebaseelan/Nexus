import { 
    FolderOpen, 
    CheckCircle2, 
    Users, 
    AlertCircle, 
    ClipboardList,
    TrendingUp, 
    TrendingDown 
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import "./StatsGrid.css";

const CountUp = ({ end, duration = 1 }) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        let start = 0;
        const endValue = parseInt(end.toString().replace(/[^0-9]/g, ''));
        if (start === endValue) return;

        let totalMiliseconds = duration * 1000;
        let incrementTime = totalMiliseconds / endValue;

        let timer = setInterval(() => {
            start += 1;
            setCount(start);
            if (start === endValue) clearInterval(timer);
        }, incrementTime);

        return () => clearInterval(timer);
    }, [end, duration]);

    return <span>{count}{end.toString().includes('%') ? '%' : ''}</span>;
};

export default function StatsGrid() {
    const currentWorkspace = useSelector(
        (state) => state?.workspace?.currentWorkspace || null
    );

    const [stats, setStats] = useState({
        totalProjects: 0,
        completedTasks: 0,
        myTasks: 0,
        overdue: 0,
        teamMembers: 0,
    });

    useEffect(() => {
        if (currentWorkspace) {
            const projects = currentWorkspace.projects || [];
            const members = currentWorkspace.members || [];
            setStats({
                totalProjects: projects.length,
                completedTasks: 84, // Simplified mock for demo
                myTasks: 12,
                overdue: 3,
                teamMembers: members.length,
            });
        }
    }, [currentWorkspace]);

    const statCards = [
        {
            icon: FolderOpen,
            title: "Total Projects",
            value: stats.totalProjects,
            color: "blue",
            trend: "+2.4%",
            trendUp: true
        },
        {
            icon: CheckCircle2,
            title: "Completed Tasks",
            value: `${stats.completedTasks}%`,
            color: "green",
            trend: "+5.1%",
            trendUp: true
        },
        {
            icon: ClipboardList,
            title: "My Tasks",
            value: stats.myTasks,
            color: "orange",
            trend: "-1",
            trendUp: false
        },
        {
            icon: AlertCircle,
            title: "Overdue",
            value: stats.overdue,
            color: "red",
            trend: "+1",
            trendUp: false
        },
        {
            icon: Users,
            title: "Team Members",
            value: stats.teamMembers,
            color: "purple",
            trend: "+3",
            trendUp: true
        },
    ];

    return (
        <div className="stats-grid">
            {statCards.map((card, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="stat-card"
                >
                    <div className="stat-card-header">
                        <div className={`stat-icon-wrapper icon--${card.color}`}>
                            <card.icon size={20} />
                        </div>
                        <div className={`stat-trend ${card.trendUp ? 'trend--up' : 'trend--down'}`}>
                            {card.trendUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {card.trend}
                        </div>
                    </div>
                    
                    <div className="stat-card-body">
                        <h3 className="stat-value">
                            <CountUp end={card.value} />
                        </h3>
                        <p className="stat-title">{card.title}</p>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
