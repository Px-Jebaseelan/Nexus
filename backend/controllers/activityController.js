import Activity from '../models/Activity.js';

export const getWorkspaceActivity = async (req, res, next) => {
    try {
        const activities = await Activity.find({ workspace: req.params.id })
            .populate('user', 'name avatar email')
            .sort('-createdAt')
            .limit(50);
        res.status(200).json({ success: true, activities });
    } catch (err) { next(err); }
};
