import express from 'express';
import {
    getWorkspaces, createWorkspace, getWorkspace, updateWorkspace, deleteWorkspace,
    inviteMember, updateMemberRole, removeMember, getWorkspaceAnalytics
} from '../controllers/workspaceController.js';
import { protect } from '../middleware/auth.js';
import projectRoutes from './projectRoutes.js';
import { getWorkspaceActivity } from '../controllers/activityController.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getWorkspaces).post(createWorkspace);
router.route('/:id').get(getWorkspace).patch(updateWorkspace).delete(deleteWorkspace);
router.post('/:id/invite', inviteMember);
router.patch('/:id/members/:userId', updateMemberRole);
router.delete('/:id/members/:userId', removeMember);
router.get('/:id/analytics', getWorkspaceAnalytics);
router.get('/:id/activity', getWorkspaceActivity);

// Nested project routes
router.use('/:workspaceId/projects', projectRoutes);

export default router;
