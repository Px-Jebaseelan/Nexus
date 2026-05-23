import { useState } from "react";
import { format, isSameDay, isBefore, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths } from "date-fns";
import { CalendarIcon, Clock, User, ChevronLeft, ChevronRight } from "lucide-react";
import "./ProjectCalendar.css";

const ProjectCalendar = ({ tasks }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const today = new Date();
    const getTasksForDate = (date) => tasks.filter((task) => isSameDay(new Date(task.due_date), date));

    const upcomingTasks = tasks
        .filter((task) => task.due_date && !isBefore(new Date(task.due_date), today) && task.status !== "DONE")
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
        .slice(0, 5);

    const overdueTasks = tasks.filter((task) => task.due_date && isBefore(new Date(task.due_date), today) && task.status !== "DONE");

    const daysInMonth = eachDayOfInterval({
        start: startOfMonth(currentMonth),
        end: endOfMonth(currentMonth),
    });

    const handleMonthChange = (direction) => {
        setCurrentMonth((prev) => (direction === "next" ? addMonths(prev, 1) : subMonths(prev, 1)));
    };

    return (
        <div className="pcal-wrapper">
            {/* Calendar View */}
            <div>
                <div className="pcal-card">
                    <div className="pcal-header">
                        <h2 className="pcal-title">
                            <CalendarIcon size={20} /> Task Calendar
                        </h2>
                        <div className="pcal-nav-bar">
                            <button onClick={() => handleMonthChange("prev")} className="pcal-nav-btn">
                                <ChevronLeft size={16} />
                            </button>
                            <span className="pcal-month-display">{format(currentMonth, "MMM yyyy")}</span>
                            <button onClick={() => handleMonthChange("next")} className="pcal-nav-btn">
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="pcal-days-header">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                            <div key={day}>{day}</div>
                        ))}
                    </div>

                    <div className="pcal-grid">
                        {daysInMonth.map((day) => {
                            const dayTasks = getTasksForDate(day);
                            const isSelected = isSameDay(day, selectedDate);
                            const hasOverdue = dayTasks.some((t) => t.status !== "DONE" && isBefore(new Date(t.due_date), today));

                            return (
                                <button
                                    key={day.toString()}
                                    onClick={() => setSelectedDate(day)}
                                    className={`pcal-day ${isSelected ? "pcal-day--selected" : ""} ${hasOverdue && !isSelected ? "pcal-day--has-overdue" : ""}`}
                                >
                                    <span>{format(day, "d")}</span>
                                    {dayTasks.length > 0 && (
                                        <div className="pcal-dots">
                                            {dayTasks.slice(0, 3).map((_, i) => (
                                                <div key={i} className={`pcal-dot ${hasOverdue ? 'pcal-dot--overdue' : ''}`} />
                                            ))}
                                            {dayTasks.length > 3 && <div className="pcal-dot pcal-dot--other" />}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Tasks for Selected Day */}
                {getTasksForDate(selectedDate).length > 0 && (
                    <div className="pcal-card pcal-selected-sect">
                        <h3 className="pcal-header pcal-title pcal-title--spacing">
                            Tasks for {format(selectedDate, "MMM d, yyyy")}
                        </h3>
                        <div className="pcal-list">
                            {getTasksForDate(selectedDate).map((task) => (
                                <div
                                    key={task.id || task._id}
                                    className={`pcal-item pcal-item--priority-${task.priority.toLowerCase()}`}
                                >
                                    <div className="pcal-item-row">
                                        <h4 className="pcal-item-title">{task.title}</h4>
                                        <span className={`pcal-badge pcal-badge--${task.type.toLowerCase()}`}>
                                            {task.type}
                                        </span>
                                    </div>
                                    <div className="pcal-item-meta">
                                        <span className="pcal-priority-label">{task.priority.toLowerCase()} priority</span>
                                        {task.assignee && (
                                            <span className="pcal-assignee">
                                                <User size={14} />
                                                {task.assignee.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Sidebar */}
            <div className="pcal-side">
                {/* Upcoming Tasks */}
                <div className="pcal-card">
                    <h3 className="pcal-side-header">
                        <Clock size={16} color="#34d399" /> Upcoming Tasks
                    </h3>
                    {upcomingTasks.length === 0 ? (
                        <p className="pcal-empty-msg">No upcoming tasks</p>
                    ) : (
                        <div className="pcal-list">
                            {upcomingTasks.map((task) => (
                                <div key={task.id || task._id} className="pcal-mini-item">
                                    <div className="pcal-mini-row">
                                        <span className="pcal-mini-title">{task.title}</span>
                                        <span className={`pcal-badge pcal-badge--${task.type.toLowerCase()}`}>
                                            {task.type}
                                        </span>
                                    </div>
                                    <p className="pcal-mini-date">{format(new Date(task.due_date), "MMM d, yyyy")}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Overdue Tasks */}
                {overdueTasks.length > 0 && (
                    <div className="pcal-overdue-box">
                        <h3 className="pcal-overdue-header">
                            <Clock size={16} /> Overdue Tasks ({overdueTasks.length})
                        </h3>
                        <div className="pcal-list">
                            {overdueTasks.slice(0, 5).map((task) => (
                                <div key={task.id || task._id} className="pcal-overdue-item" >
                                    <div className="pcal-mini-row">
                                        <span className="pcal-overdue-title">{task.title}</span>
                                        <span className="pcal-badge pcal-badge--overdue">
                                            {task.type}
                                        </span>
                                    </div>
                                    <p className="pcal-overdue-date">
                                        Due {format(new Date(task.due_date), "MMM d, yyyy")}
                                    </p>
                                </div>
                            ))}
                            {overdueTasks.length > 5 && (
                                <p className="pcal-overdue-more">
                                    +{overdueTasks.length - 5} more overdue tasks
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectCalendar;
