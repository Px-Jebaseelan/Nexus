import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Workspace from './backend/models/Workspace.js';
import Task from './backend/models/Task.js';

dotenv.config({ path: './backend/.env' });

async function test() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('connected');
    const workspaces = await Workspace.find().limit(1);
    if (!workspaces.length) return console.log('no workspaces');
    
    const workspace = await Workspace.findById(workspaces[0]._id)
            .populate('projects', 'name priority')
            .populate('members.user', 'name avatar email');
            
    const tasks = await Task.find({ workspace: workspace._id }).populate('assignee', 'name avatar');
    
    // 1. Executive Pulse
    const totalProjects = workspace.projects.length;
    const totalMembers = workspace.members.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length;
    // const myTasks = tasks.filter(t => t.assignee && t.assignee._id.toString() === req.user._id.toString()).length;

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
    console.log(workloads);
    process.exit(0);
}
test().catch(e => { console.error('CRASH:', e); process.exit(1); });
