import Task from '../models/Task.js';
import Project from '../models/Project.js';
import Workspace from '../models/Workspace.js';
import { logActivity, createNotification } from '../utils/activityLogger.js';

export const getMyTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({ assignee: req.user._id })
            .populate('project', 'name workspace')
            .populate('workspace', 'name')
            .sort('-dueDate');
        res.status(200).json({ success: true, tasks });
    } catch (err) { next(err); }
};

export const getTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find({ project: req.params.projectId })
            .populate('assignee reporter', 'name avatar email')
            .sort('-createdAt');
        res.status(200).json({ success: true, tasks });
    } catch (err) { next(err); }
};

export const createTask = async (req, res, next) => {
    try {
        const { title, description, assignee, priority, dueDate, tags, status } = req.body;
        const { projectId } = req.params;

        const project = await Project.findById(projectId);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        const task = await Task.create({
            title, description, assignee, priority, dueDate, tags, status,
            project: projectId,
            workspace: project.workspace,
            reporter: req.user._id,
        });

        await Project.findByIdAndUpdate(projectId, { $push: { tasks: task._id } });
        await logActivity({ workspaceId: project.workspace, userId: req.user._id, action: 'created', entity: 'task', entityId: task._id, entityName: task.title });

        if (assignee && assignee.toString() !== req.user._id.toString()) {
            await createNotification({ userId: assignee, type: 'task_assigned', message: `You were assigned to task "${task.title}"`, link: `/tasks/${task._id}` });
        }

        const populated = await Task.findById(task._id).populate('assignee reporter', 'name avatar email');
        res.status(201).json({ success: true, task: populated });
    } catch (err) { next(err); }
};

export const getTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate('assignee reporter', 'name avatar email')
            .populate('comments.user', 'name avatar email');
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
        res.status(200).json({ success: true, task });
    } catch (err) { next(err); }
};

export const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        // Permission Check: Only workspace owners and admins can update task status/details
        const workspace = await Workspace.findById(task.workspace);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const member = workspace.members.find(m => m.user.toString() === req.user._id.toString());
        if (!member || !['owner', 'admin'].includes(member.role)) {
            return res.status(403).json({ success: false, message: 'Only admins and owners can update tasks' });
        }

        const prevAssignee = task.assignee?.toString();
        Object.assign(task, req.body);
        await task.save();

        // Notify new assignee if changed
        if (req.body.assignee && req.body.assignee.toString() !== prevAssignee) {
            await createNotification({ userId: req.body.assignee, type: 'task_assigned', message: `You were assigned to "${task.title}"`, link: `/tasks/${task._id}` });
        }

        await logActivity({ workspaceId: task.workspace, userId: req.user._id, action: 'updated', entity: 'task', entityId: task._id, entityName: task.title });

        // Recalculate project progress
        const project = await Project.findById(task.project);
        if (project) {
            const allTasks = await Task.find({ project: task.project });
            const done = allTasks.filter(t => t.status === 'done').length;
            project.progress = allTasks.length > 0 ? Math.round((done / allTasks.length) * 100) : 0;
            await project.save();
        }

        const populated = await Task.findById(task._id).populate('assignee reporter', 'name avatar email').populate('comments.user', 'name avatar email');
        res.status(200).json({ success: true, task: populated });
    } catch (err) { next(err); }
};

export const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        // Permission Check: Only workspace owners and admins can delete tasks
        const workspace = await Workspace.findById(task.workspace);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const member = workspace.members.find(m => m.user.toString() === req.user._id.toString());
        if (!member || !['owner', 'admin'].includes(member.role)) {
            return res.status(403).json({ success: false, message: 'Only admins and owners can delete tasks' });
        }

        await Project.findByIdAndUpdate(task.project, { $pull: { tasks: task._id } });
        await logActivity({ workspaceId: task.workspace, userId: req.user._id, action: 'deleted', entity: 'task', entityName: task.title });
        await task.deleteOne();
        res.status(200).json({ success: true, message: 'Task deleted' });
    } catch (err) { next(err); }
};

export const addComment = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        task.comments.push({ user: req.user._id, text: req.body.text });
        await task.save();

        if (task.assignee && task.assignee.toString() !== req.user._id.toString()) {
            await createNotification({ userId: task.assignee, type: 'comment_added', message: `New comment on "${task.title}"`, link: `/tasks/${task._id}` });
        }

        await logActivity({ workspaceId: task.workspace, userId: req.user._id, action: 'commented', entity: 'task', entityId: task._id, entityName: task.title });
        const populated = await Task.findById(task._id).populate('comments.user', 'name avatar email');
        res.status(200).json({ success: true, comments: populated.comments });
    } catch (err) { next(err); }
};

export const deleteComment = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
        task.comments = task.comments.filter(c => c._id.toString() !== req.params.commentId);
        await task.save();
        res.status(200).json({ success: true, message: 'Comment deleted' });
    } catch (err) { next(err); }
};
