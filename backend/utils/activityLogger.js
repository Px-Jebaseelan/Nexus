import Activity from '../models/Activity.js';
import Notification from '../models/Notification.js';

export const logActivity = async ({ workspaceId, userId, action, entity, entityId, entityName, metadata = {} }) => {
    try {
        await Activity.create({
            workspace: workspaceId,
            user: userId,
            action,
            entity,
            entityId,
            entityName,
            metadata,
        });
    } catch (err) {
        console.error('Activity log error:', err.message);
    }
};

export const createNotification = async ({ userId, type, message, link, metadata = {} }) => {
    try {
        await Notification.create({ user: userId, type, message, link, metadata });
    } catch (err) {
        console.error('Notification error:', err.message);
    }
};
