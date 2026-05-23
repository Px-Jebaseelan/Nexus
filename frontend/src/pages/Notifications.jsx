import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Trash2, Check, CheckCircle2 } from 'lucide-react';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { getNotifications, markAsRead, markAllAsRead, clearNotifications } from '../api/notification';
import toast from 'react-hot-toast';
import { formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import './Dashboard.css';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const { data } = await getNotifications();
            setNotifications(data.notifications || []);
        } catch (error) {
            toast.error("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await markAsRead(id);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
        } catch (error) {
            toast.error("Failed to update notification");
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead();
            setNotifications(notifications.map(n => ({ ...n, read: true })));
            toast.success("All marked as read");
        } catch (error) {
            toast.error("Failed to update notifications");
        }
    };

    const handleClearAll = async () => {
        try {
            await clearNotifications();
            setNotifications([]);
            toast.success("All notifications cleared");
            setConfirmModalOpen(false);
        } catch (error) {
            toast.error("Failed to clear notifications");
        }
    };

    const renderNotificationGroup = (title, items) => {
        if (items.length === 0) return null;
        return (
            <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--color-text-secondary)', marginBottom: '12px', paddingLeft: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {title}
                </h3>
                <div className="profile-card" style={{ backgroundColor: 'var(--color-surface-2)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <AnimatePresence>
                        {items.map(notification => (
                            <motion.div 
                                key={notification._id}
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                style={{ 
                                    padding: '20px 24px', 
                                    borderBottom: '1px solid var(--color-border)', 
                                    display: 'flex', 
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    backgroundColor: notification.read ? 'transparent' : 'var(--color-primary-light)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    {!notification.read && <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />}
                                    <div>
                                        <p style={{ fontWeight: notification.read ? '500' : '700', fontSize: '15px', marginBottom: '4px' }}>
                                            {notification.message}
                                        </p>
                                        <p style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                        </p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    {notification.link && (
                                        <a href={notification.link} style={{ display: 'inline-flex', padding: '8px 16px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)', fontSize: '12px', fontWeight: 'bold' }}>
                                            View
                                        </a>
                                    )}
                                    {!notification.read && (
                                        <Button variant="ghost" size="sm" onClick={() => handleMarkAsRead(notification._id)}>
                                            <Check size={16} />
                                        </Button>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        );
    };

    const todayItems = notifications.filter(n => isToday(new Date(n.createdAt)));
    const yesterdayItems = notifications.filter(n => isYesterday(new Date(n.createdAt)));
    const olderItems = notifications.filter(n => !isToday(new Date(n.createdAt)) && !isYesterday(new Date(n.createdAt)));

    return (
        <div className="dashboard">
            <header className="dashboard__header">
                <div>
                    <h1 className="dashboard__title">Notifications</h1>
                    <p className="dashboard__subtitle">Stay updated with project activity and team mentions.</p>
                </div>
                <div className="dashboard__header-actions">
                    <Button variant="ghost" size="md" onClick={handleMarkAllAsRead} disabled={notifications.length === 0}>
                        <CheckCircle2 size={18} style={{ marginRight: '8px' }} />
                        <span>Mark All Read</span>
                    </Button>
                    <Button variant="outline" size="md" onClick={() => setConfirmModalOpen(true)} disabled={notifications.length === 0}>
                        <Trash2 size={18} style={{ marginRight: '8px', color: 'var(--color-danger)' }} />
                        <span style={{ color: 'var(--color-danger)' }}>Clear All</span>
                    </Button>
                </div>
            </header>

            <div className="dashboard-panels" style={{ display: 'block' }}>
                {loading ? (
                    <div className="placeholder-card shimmer" style={{ padding: '40px', textAlign: 'center' }}>
                        Loading notifications...
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="profile-card" style={{ padding: '40px' }}>
                        <EmptyState 
                            illustration={<Bell size={48} color="var(--color-primary-muted)" />}
                            title="You're All Caught Up"
                            description="There are currently no new notifications or activities to display."
                        />
                    </div>
                ) : (
                    <div>
                        {renderNotificationGroup("Today", todayItems)}
                        {renderNotificationGroup("Yesterday", yesterdayItems)}
                        {renderNotificationGroup("Older", olderItems)}
                    </div>
                )}
            </div>

            <Modal
                isOpen={confirmModalOpen}
                onClose={() => setConfirmModalOpen(false)}
                title="Clear All Notifications"
            >
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                    Are you sure you want to permanently delete all notifications? This action cannot be undone.
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <Button variant="ghost" onClick={() => setConfirmModalOpen(false)}>Cancel</Button>
                    <Button variant="primary" style={{ backgroundColor: 'var(--color-danger)' }} onClick={handleClearAll}>Delete All</Button>
                </div>
            </Modal>
        </div>
    );
};

export default Notifications;
