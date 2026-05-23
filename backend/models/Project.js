import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    name: { type: String, required: [true, 'Project name is required'], trim: true },
    description: { type: String, default: '' },
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    status: { type: String, enum: ['active', 'completed', 'on-hold', 'cancelled', 'archived'], default: 'active' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    tasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    startDate: { type: Date },
    dueDate: { type: Date },
    progress: { type: Number, default: 0, min: 0, max: 100 },
}, { timestamps: true });

projectSchema.index({ name: 1 });
projectSchema.index({ workspace: 1 });
projectSchema.index({ status: 1 });

const Project = mongoose.model('Project', projectSchema);
export default Project;
