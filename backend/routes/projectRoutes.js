import express from 'express';
import {
    getProjects, createProject, getProject, updateProject, deleteProject,
    addProjectMember, removeProjectMember, getProjectAnalytics
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';
import { projectValidation, validate } from '../middleware/validationMiddleware.js';

const router = express.Router({ mergeParams: true });

router.use(protect);

router.route('/')
    .get(getProjects)
    .post(projectValidation, validate, createProject);

router.route('/:id')
    .get(getProject)
    .patch(projectValidation, validate, updateProject)
    .delete(deleteProject);
router.post('/:id/members', addProjectMember);
router.delete('/:id/members/:userId', removeProjectMember);
router.get('/:id/analytics', getProjectAnalytics);

export default router;
