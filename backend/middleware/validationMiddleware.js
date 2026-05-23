import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ 
            success: false, 
            errors: errors.array().map(err => ({ field: err.path, message: err.msg })) 
        });
    }
    next();
};

export const projectValidation = [
    body('name').notEmpty().withMessage('Project name is mandatory').trim(),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority protocol'),
    body('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO protocol'),
    body('dueDate').optional().isISO8601().withMessage('Due date must be a valid ISO protocol'),
];

export const taskValidation = [
    body('title').notEmpty().withMessage('Task title is mandatory').trim(),
    body('status').optional().isIn(['todo', 'in-progress', 'in-review', 'done']).withMessage('Invalid status code'),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority protocol'),
];

export const messageValidation = [
    body('content').notEmpty().withMessage('Message content is required').trim()
        .isLength({ min: 1, max: 5000 }).withMessage('Message must be between 1 and 5000 characters'),
    body('attachments').optional().isArray().withMessage('Attachments must be an array'),
];

export const conversationValidation = [
    body('userId').notEmpty().withMessage('User ID is required').trim()
        .matches(/^[0-9a-fA-F]{24}$/).withMessage('Invalid user ID format'),
];
