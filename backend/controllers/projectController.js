import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Workspace from '../models/Workspace.js';
import { logActivity, createNotification } from '../utils/activityLogger.js';

export const getProjects = async (req, res, next) => {
    try {
        const projects = await Project.find({ workspace: req.params.workspaceId })
            .populate('members', 'name avatar email')
            .populate('tasks');
        res.status(200).json({ success: true, projects });
    } catch (err) { next(err); }
};

export const createProject = async (req, res, next) => {
    try {
        const { name, description, startDate, dueDate, priority } = req.body;
        const { workspaceId } = req.params;

        const project = await Project.create({
            name, description, startDate, dueDate, priority,
            workspace: workspaceId,
            members: [req.user._id],
        });

        await Workspace.findByIdAndUpdate(workspaceId, { $push: { projects: project._id } });
        await logActivity({ workspaceId, userId: req.user._id, action: 'created', entity: 'project', entityId: project._id, entityName: project.name });

        const populated = await Project.findById(project._id).populate('members', 'name avatar email');
        res.status(201).json({ success: true, project: populated });
    } catch (err) { next(err); }
};

export const getProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('members', 'name avatar email')
            .populate({ path: 'tasks', populate: { path: 'assignee reporter', select: 'name avatar email' } });
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.status(200).json({ success: true, project });
    } catch (err) { next(err); }
};

export const updateProject = async (req, res, next) => {
    try {
        const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
            .populate('members', 'name avatar email');
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        await logActivity({ workspaceId: project.workspace, userId: req.user._id, action: 'updated', entity: 'project', entityId: project._id, entityName: project.name });
        res.status(200).json({ success: true, project });
    } catch (err) { next(err); }
};

export const deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        await Task.deleteMany({ project: project._id });
        await Workspace.findByIdAndUpdate(project.workspace, { $pull: { projects: project._id } });
        await logActivity({ workspaceId: project.workspace, userId: req.user._id, action: 'deleted', entity: 'project', entityName: project.name });
        await project.deleteOne();
        res.status(200).json({ success: true, message: 'Project deleted' });
    } catch (err) { next(err); }
};

export const addProjectMember = async (req, res, next) => {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            { $addToSet: { members: req.body.userId } },
            { new: true }
        ).populate('members', 'name avatar email');
        await logActivity({ workspaceId: project.workspace, userId: req.user._id, action: 'added_member', entity: 'project', entityId: project._id, entityName: project.name });
        res.status(200).json({ success: true, project });
    } catch (err) { next(err); }
};

export const removeProjectMember = async (req, res, next) => {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            { $pull: { members: req.params.userId } },
            { new: true }
        ).populate('members', 'name avatar email');
        res.status(200).json({ success: true, project });
    } catch (err) { next(err); }
};

export const getProjectAnalytics = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        const tasks = await Task.find({ project: project._id }).populate('assignee', 'name avatar');

        const byStatus = { todo: 0, 'in-progress': 0, 'in-review': 0, done: 0 };
        const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 };
        const byAssignee = {};

        tasks.forEach(t => {
            byStatus[t.status] = (byStatus[t.status] || 0) + 1;
            byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
            if (t.assignee) {
                const name = t.assignee.name;
                byAssignee[name] = (byAssignee[name] || 0) + 1;
            }
        });

        res.status(200).json({
            success: true,
            analytics: {
                totalTasks: tasks.length,
                byStatus,
                byPriority,
                byAssignee: Object.entries(byAssignee).map(([name, count]) => ({ name, count })),
                completionRate: tasks.length > 0 ? Math.round((byStatus.done / tasks.length) * 100) : 0,
            },
        });
    } catch (err) { next(err); }
};
