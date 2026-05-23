import Project from '../models/Project.js';
import Task from '../models/Task.js';

/**
 * @desc    Global search across projects and tasks
 * @route   GET /api/search
 * @access  Private
 */
export const globalSearch = async (req, res, next) => {
    try {
        const { q, workspaceId } = req.query;
        if (!q) return res.status(200).json({ success: true, results: { projects: [], tasks: [] } });

        const searchRegex = new RegExp(q, 'i');

        // Query Projects
        const projects = await Project.find({
            workspace: workspaceId,
            $or: [
                { name: searchRegex },
                { description: searchRegex }
            ]
        }).limit(5).populate('members', 'name avatar');

        // Query Tasks
        const tasks = await Task.find({
            workspace: workspaceId,
            $or: [
                { title: searchRegex },
                { description: searchRegex },
                { tags: { $in: [searchRegex] } }
            ]
        }).limit(10).populate('project', 'name').populate('assignee', 'name avatar');

        res.status(200).json({
            success: true,
            results: {
                projects,
                tasks
            }
        });
    } catch (err) {
        next(err);
    }
};
