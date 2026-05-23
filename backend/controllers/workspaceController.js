import Workspace from '../models/Workspace.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Invitation from '../models/Invitation.js';
import { logActivity, createNotification } from '../utils/activityLogger.js';
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';
import Task from '../models/Task.js';

// @desc    Get all workspaces for user
export const getWorkspaces = async (req, res, next) => {
    try {
        const workspaces = await Workspace.find({
            'members.user': req.user._id,
        }).populate('owner', 'name avatar email').populate('members.user', 'name avatar email');

        res.status(200).json({ success: true, workspaces });
    } catch (err) {
        next(err);
    }
};

// @desc    Create workspace
export const createWorkspace = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString(36);

        const workspace = await Workspace.create({
            name, slug, description,
            owner: req.user._id,
            members: [{ user: req.user._id, role: 'owner' }],
        });

        await User.findByIdAndUpdate(req.user._id, { $push: { workspaces: workspace._id } });

        await logActivity({ workspaceId: workspace._id, userId: req.user._id, action: 'created', entity: 'workspace', entityId: workspace._id, entityName: workspace.name });

        const populated = await Workspace.findById(workspace._id).populate('owner', 'name avatar email').populate('members.user', 'name avatar email');
        res.status(201).json({ success: true, workspace: populated });
    } catch (err) {
        next(err);
    }
};

// @desc    Get single workspace
export const getWorkspace = async (req, res, next) => {
    try {
        const workspace = await Workspace.findById(req.params.id)
            .populate('owner', 'name avatar email')
            .populate('members.user', 'name avatar email')
            .populate({ path: 'projects', populate: { path: 'members', select: 'name avatar email' } });

        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const isMember = workspace.members.some(m => m.user._id.toString() === req.user._id.toString());
        if (!isMember) return res.status(403).json({ success: false, message: 'Access denied' });

        const pendingInvitations = await Invitation.find({ workspace: workspace._id, status: 'pending' });

        res.status(200).json({ success: true, workspace: { ...workspace._doc, pendingInvitations } });
    } catch (err) {
        next(err);
    }
};

// @desc    Update workspace
export const updateWorkspace = async (req, res, next) => {
    try {
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const member = workspace.members.find(m => m.user.toString() === req.user._id.toString());
        if (!member || !['owner', 'admin'].includes(member.role)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const { name, description, logo } = req.body;
        if (name) workspace.name = name;
        if (description !== undefined) workspace.description = description;
        if (logo !== undefined) workspace.logo = logo;
        await workspace.save();

        res.status(200).json({ success: true, workspace });
    } catch (err) {
        next(err);
    }
};

// @desc    Delete workspace
export const deleteWorkspace = async (req, res, next) => {
    try {
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });
        if (workspace.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Only owner can delete workspace' });
        }

        // Cascade delete: Projects and Tasks
        await Task.deleteMany({ workspace: workspace._id });
        await Project.deleteMany({ workspace: workspace._id });
        
        await User.updateMany({ workspaces: workspace._id }, { $pull: { workspaces: workspace._id } });
        await workspace.deleteOne();

        res.status(200).json({ success: true, message: 'Workspace and all associated projects/tasks deleted' });
    } catch (err) {
        next(err);
    }
};

// @desc    Invite member by email
// @desc    Invite member by email (supports unregistered users)
export const inviteMember = async (req, res, next) => {
    try {
        const { email, role = 'member' } = req.body;
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        // Edge Case: Can't invite yourself
        if (email.toLowerCase() === req.user.email.toLowerCase()) {
            return res.status(400).json({ success: false, message: 'You cannot invite yourself to your own workspace' });
        }

        const invitee = await User.findOne({ email: email.toLowerCase() });

        if (invitee) {
            // Case 1: User already exists
            const alreadyMember = workspace.members.some(m => m.user.toString() === invitee._id.toString());
            if (alreadyMember) return res.status(400).json({ success: false, message: 'User is already a member' });

            workspace.members.push({ user: invitee._id, role });
            await workspace.save();
            await User.findByIdAndUpdate(invitee._id, { $addToSet: { workspaces: workspace._id } });

            await createNotification({ userId: invitee._id, type: 'member_added', message: `You were added to workspace "${workspace.name}"`, link: `/workspace/${workspace.slug}/dashboard` });
            await logActivity({ workspaceId: workspace._id, userId: req.user._id, action: 'invited', entity: 'member', entityId: invitee._id, entityName: invitee.name });

            const updated = await Workspace.findById(workspace._id).populate('members.user', 'name avatar email');
            return res.status(200).json({ success: true, message: 'Member added successfully', workspace: updated });
        } else {
            // Case 2: User does not exist - create or update a pending Invitation
            let invitation = await Invitation.findOne({ email: email.toLowerCase(), workspace: workspace._id });
            const token = crypto.randomBytes(32).toString('hex');

            if (invitation) {
                // Resend Case: Update token and status if previously revoked
                invitation.token = token;
                invitation.status = 'pending';
                invitation.role = role;
                await invitation.save();
            } else {
                invitation = await Invitation.create({
                    email: email.toLowerCase(),
                    workspace: workspace._id,
                    role,
                    invitedBy: req.user._id,
                    token
                });
            }

            // Send Invitation Email with error handling
            const signupUrl = `${process.env.CLIENT_URL}/signup?email=${encodeURIComponent(email)}&inviteToken=${token}`;
            try {
                await sendEmail({
                    to: email,
                    subject: `Invitation to join ${workspace.name} on Nexus`,
                    html: `
                        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                            <h2 style="color: #3b82f6;">Join ${workspace.name}</h2>
                            <p>Hi there,</p>
                            <p><strong>${req.user.name}</strong> has invited you to join their workspace <strong>${workspace.name}</strong> on Nexus.</p>
                            <p style="margin: 30px 0;">
                                <a href="${signupUrl}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Accept Invitation</a>
                            </p>
                            <p style="color: #666; font-size: 14px;">If you don't have an account, you'll be asked to create one first.</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                            <p style="font-size: 12px; color: #999;">Nexus — Collaborative Project Governance</p>
                        </div>
                    `
                });
                console.log(`Invitation email sent to ${email} for workspace ${workspace.name}`);
            } catch (emailErr) {
                console.error(`Failed to send invitation email to ${email}:`, emailErr.message);
                // Don't fail the API call if email fails, just log it
                // The invitation is still created in the database
            }

            await logActivity({ workspaceId: workspace._id, userId: req.user._id, action: 'invited_new', entity: 'member', entityName: email });

            return res.status(200).json({ success: true, message: invitation ? 'Invitation email resent!' : 'Invitation email sent to new user!' });
        }
    } catch (err) {
        next(err);
    }
};

// @desc    Update member role
export const updateMemberRole = async (req, res, next) => {
    try {
        const { role } = req.body;
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const requester = workspace.members.find(m => m.user.toString() === req.user._id.toString());
        if (!requester || !['owner', 'admin'].includes(requester.role)) {
            return res.status(403).json({ success: false, message: 'Not authorized to change roles' });
        }

        const memberIndex = workspace.members.findIndex(m => m.user.toString() === req.params.userId);
        if (memberIndex === -1) return res.status(404).json({ success: false, message: 'Member not found' });

        const targetMember = workspace.members[memberIndex];

        // Edge Case: Admin cannot change Owner's role
        if (requester.role === 'admin' && targetMember.role === 'owner') {
            return res.status(403).json({ success: false, message: 'Admins cannot change owner roles' });
        }

        // Edge Case: Owner cannot demote self if they are the only owner
        if (targetMember.user.toString() === req.user._id.toString() && targetMember.role === 'owner') {
            const otherOwners = workspace.members.filter(m => m.role === 'owner' && m.user.toString() !== req.user._id.toString());
            if (otherOwners.length === 0) {
                return res.status(400).json({ success: false, message: 'You must transfer ownership before demoting yourself' });
            }
        }

        workspace.members[memberIndex].role = role;
        await workspace.save();

        const updated = await Workspace.findById(workspace._id).populate('members.user', 'name avatar email');
        res.status(200).json({ success: true, message: 'Role updated successfully', workspace: updated });
    } catch (err) {
        next(err);
    }
};

// @desc    Remove member or leave workspace
export const removeMember = async (req, res, next) => {
    try {
        const workspace = await Workspace.findById(req.params.id);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const requester = workspace.members.find(m => m.user.toString() === req.user._id.toString());
        const isSelf = req.params.userId === req.user._id.toString();

        if (!isSelf) {
            // Authorized removal
            if (!requester || !['owner', 'admin'].includes(requester.role)) {
                return res.status(403).json({ success: false, message: 'Not authorized to remove members' });
            }

            const targetMember = workspace.members.find(m => m.user.toString() === req.params.userId);
            if (requester.role === 'admin' && targetMember?.role === 'owner') {
                return res.status(403).json({ success: false, message: 'Admins cannot remove owners' });
            }
        } else {
            // Self removal (Leave)
            const myMember = workspace.members.find(m => m.user.toString() === req.user._id.toString());
            if (myMember?.role === 'owner') {
                const otherOwners = workspace.members.filter(m => m.role === 'owner' && m.user.toString() !== req.user._id.toString());
                if (otherOwners.length === 0) {
                    return res.status(400).json({ success: false, message: 'Owners cannot leave if they are the only owner. Transfer ownership first.' });
                }
            }
        }

        workspace.members = workspace.members.filter(m => m.user.toString() !== req.params.userId);
        await workspace.save();
        await User.findByIdAndUpdate(req.params.userId, { $pull: { workspaces: workspace._id } });

        const updated = await Workspace.findById(workspace._id).populate('members.user', 'name avatar email');
        res.status(200).json({ success: true, message: isSelf ? 'You have left the workspace' : 'Member removed successfully', workspace: updated });
    } catch (err) {
        next(err);
    }
};

// @desc    Get workspace analytics
export const getWorkspaceAnalytics = async (req, res, next) => {
    try {
        const workspace = await Workspace.findById(req.params.id)
            .populate('projects', 'name priority')
            .populate('members.user', 'name avatar email');
            
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const Task = (await import('../models/Task.js')).default;
        const tasks = await Task.find({ workspace: workspace._id }).populate('assignee', 'name avatar');

        // 1. Executive Pulse
        const totalProjects = workspace.projects.length;
        const totalMembers = workspace.members.length;
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(t => t.status === 'done').length;
        const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;
        const myTasks = tasks.filter(t => t.assignee && t.assignee._id.toString() === req.user._id.toString()).length;

        // 2. Resource & Workload Logistics
        const workloads = workspace.members.map(member => {
            if (!member.user) return null; // Skip orphaned members
            const memberUserId = member.user._id.toString();
            const memberTasks = tasks.filter(t => t.assignee && t.assignee._id.toString() === memberUserId);
            const completed = memberTasks.filter(t => t.status === 'done').length;
            const pending = memberTasks.filter(t => t.status !== 'done').length;
            
            return {
                user: member.user,
                total: memberTasks.length,
                completed,
                pending
            };
        }).filter(Boolean).sort((a, b) => b.total - a.total); // Sort heavily loaded users first

        // 3. Project Health Intelligence
        const projectHealth = workspace.projects.map(project => {
            if (!project) return null; // Skip orphaned projects
            const projectId = project._id.toString();
            const projTasks = tasks.filter(t => t.project && t.project.toString() === projectId);
            const completed = projTasks.filter(t => t.status === 'done').length;
            const total = projTasks.length;
            const overdue = projTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;
            
            const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
            
            return {
                _id: project._id,
                name: project.name,
                priority: project.priority || 'medium',
                progress,
                totalTasks: total,
                completedTasks: completed,
                overdueTasks: overdue
            };
        });

        // 4. Graphical Intelligence Models
        const priorityDistro = [
            { name: 'Urgent', value: tasks.filter(t => t.priority === 'urgent').length },
            { name: 'High', value: tasks.filter(t => t.priority === 'high').length },
            { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length },
            { name: 'Low', value: tasks.filter(t => t.priority === 'low').length }
        ].filter(d => d.value > 0);

        res.status(200).json({
            success: true,
            analytics: { 
                pulse: { totalProjects, totalMembers, totalTasks, completedTasks, overdueTasks, myTasks },
                workloads,
                projectHealth,
                priorityDistro
            },
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Global search across projects and tasks in a workspace
export const searchWorkspace = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { q } = req.query;

        if (!q) {
            return res.status(200).json({ success: true, results: { projects: [], tasks: [] } });
        }

        const workspace = await Workspace.findById(id);
        if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

        const isMember = workspace.members.some(m => m.user.toString() === req.user._id.toString());
        if (!isMember) return res.status(403).json({ success: false, message: 'Access denied' });

        const searchRegex = new RegExp(q, 'i');

        const projects = await Project.find({
            workspace: id,
            $or: [
                { name: searchRegex },
                { description: searchRegex }
            ]
        }).populate('members', 'name avatar');

        const tasks = await Task.find({
            workspace: id,
            $or: [
                { title: searchRegex },
                { description: searchRegex }
            ]
        }).populate('assignee', 'name avatar').populate('project', 'name');

        res.status(200).json({
            success: true,
            results: {
                projects,
                tasks,
                meta: {
                    query: q,
                    totalProjects: projects.length,
                    totalTasks: tasks.length
                }
            }
        });
    } catch (err) {
        next(err);
    }
};
