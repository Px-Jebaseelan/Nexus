import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { getMyTasks } from '../api/task';
import toast from 'react-hot-toast';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay } from 'date-fns';
import './Dashboard.css';

const Calendar = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState({ isOpen: false, date: null, tasks: [] });

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const { data } = await getMyTasks();
            setTasks(data.tasks);
        } catch (error) {
            toast.error("Failed to fetch tasks for calendar");
        } finally {
            setLoading(false);
        }
    };

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const openDayModal = (date, dayTasks) => {
        if (dayTasks.length > 0) {
            setSelectedDay({ isOpen: true, date, tasks: dayTasks });
        }
    };

    const closeDayModal = () => {
        setSelectedDay({ isOpen: false, date: null, tasks: [] });
    };

    return (
        <div className="dashboard">
            <header className="dashboard__header">
                <div>
                    <h1 className="dashboard__title">Calendar</h1>
                    <p className="dashboard__subtitle">Personal schedule and project timelines.</p>
                </div>
            </header>

            <div className="dashboard-panels" style={{ display: 'block' }}>
                {loading ? (
                    <div className="placeholder-card shimmer" style={{ padding: '40px', textAlign: 'center' }}>
                        Loading calendar...
                    </div>
                ) : (
                    <div className="profile-card" style={{ backgroundColor: 'var(--color-surface-2)', padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ fontSize: '20px', fontWeight: '800' }}>{format(currentDate, 'MMMM yyyy')}</h2>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>Prev</Button>
                                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
                                <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>Next</Button>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '8px', marginBottom: '8px' }}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                <div key={day} style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--color-text-secondary)', fontSize: '14px' }}>{day}</div>
                            ))}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '8px' }}>
                            {days.map(day => {
                                const dayTasks = tasks.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), day));
                                const isCurrentMonth = isSameMonth(day, monthStart);
                                const isToday = isSameDay(day, new Date());
                                const displayTasks = dayTasks.slice(0, 3);
                                const extraTasksCount = dayTasks.length - 3;

                                return (
                                    <div 
                                        key={day.toISOString()} 
                                        onClick={() => openDayModal(day, dayTasks)}
                                        style={{ 
                                            minHeight: '100px', 
                                            padding: '8px', 
                                            border: isToday ? '2px solid var(--color-primary)' : '1px solid var(--color-border)', 
                                            borderRadius: 'var(--radius-sm)',
                                            backgroundColor: isCurrentMonth ? 'var(--color-surface)' : 'var(--color-surface-3)',
                                            opacity: isCurrentMonth ? 1 : 0.5,
                                            cursor: dayTasks.length > 0 ? 'pointer' : 'default',
                                            transition: 'var(--transition-fast)',
                                        }}
                                        onMouseEnter={(e) => {
                                            if (dayTasks.length > 0) e.currentTarget.style.borderColor = 'var(--color-primary-muted)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = isToday ? 'var(--color-primary)' : 'var(--color-border)';
                                        }}
                                    >
                                        <div style={{ fontWeight: 'bold', marginBottom: '8px', color: isToday ? 'var(--color-primary)' : 'inherit', display: 'flex', justifyContent: 'space-between' }}>
                                            <span>{format(day, 'd')}</span>
                                            {isToday && <span style={{ fontSize: '10px', backgroundColor: 'var(--color-primary)', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>Today</span>}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            {displayTasks.map(task => (
                                                <div 
                                                    key={task._id} 
                                                    style={{ 
                                                        fontSize: '11px', 
                                                        padding: '4px 6px', 
                                                        backgroundColor: 'var(--color-primary-light)', 
                                                        color: 'var(--color-primary)', 
                                                        borderRadius: '4px', 
                                                        whiteSpace: 'nowrap', 
                                                        overflow: 'hidden', 
                                                        textOverflow: 'ellipsis',
                                                        fontWeight: '500'
                                                    }}
                                                >
                                                    {task.title}
                                                </div>
                                            ))}
                                            {extraTasksCount > 0 && (
                                                <div style={{ fontSize: '11px', padding: '4px 6px', color: 'var(--color-text-secondary)', fontWeight: 'bold', textAlign: 'center' }}>
                                                    +{extraTasksCount} more
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            <Modal 
                isOpen={selectedDay.isOpen} 
                onClose={closeDayModal} 
                title={selectedDay.date ? `Tasks for ${format(selectedDay.date, 'MMMM d, yyyy')}` : 'Tasks'}
                size="md"
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '8px' }}>
                    {selectedDay.tasks.map(task => (
                        <div key={task._id} style={{ padding: '16px', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-surface-2)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <h4 style={{ fontWeight: '700', fontSize: '15px' }}>{task.title}</h4>
                                <Badge color={task.status === 'done' ? 'success' : 'info'}>{task.status.replace('_', ' ').toUpperCase()}</Badge>
                            </div>
                            <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>{task.description || "No description provided."}</p>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                    <Button variant="outline" onClick={closeDayModal}>Close</Button>
                </div>
            </Modal>
        </div>
    );
};

export default Calendar;
