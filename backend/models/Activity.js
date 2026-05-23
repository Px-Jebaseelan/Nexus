import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true }, // e.g. 'created', 'updated', 'deleted', 'assigned'
    entity: { type: String, enum: ['project', 'task', 'member', 'workspace'], required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    entityName: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
