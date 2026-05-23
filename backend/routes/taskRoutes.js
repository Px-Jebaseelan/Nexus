import express from 'express';
import {
    getTasks, createTask, getTask, updateTask, deleteTask,
    addComment, deleteComment, getMyTasks
} from '../controllers/taskController.js';
import { protect } from '../middleware/auth.js';
import { taskValidation, validate } from '../middleware/validationMiddleware.js';

const router = express.Router({ mergeParams: true });

router.use(protect);

// /api/projects/:projectId/tasks
router.route('/')
    .get(getTasks)
    .post(taskValidation, validate, createTask);

router.get('/my-tasks', getMyTasks);

// /api/tasks/:id
router.route('/:id')
    .get(getTask)
    .patch(taskValidation, validate, updateTask)
    .delete(deleteTask);
router.post('/:id/comments', addComment);
router.delete('/:id/comments/:commentId', deleteComment);

export default router;
