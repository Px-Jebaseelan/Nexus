import { format } from "date-fns";
import { Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { updateProject } from "../api/project";
import AddProjectMember from "./AddProjectMember";
import Button from "./ui/Button";
import "./ProjectSettings.css";

export default function ProjectSettings({ project }) {

    const [formData, setFormData] = useState({
        name: "New Website Launch",
        description: "Initial launch for new web platform.",
        status: "PLANNING",
        priority: "MEDIUM",
        start_date: "2025-09-10",
        end_date: "2025-10-15",
        progress: 30,
    });

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        toast.loading("Saving project configuration...", { id: "save-proj" });
        try {
            await updateProject(project._id, formData);
            toast.success("Project updated successfully!", { id: "save-proj" });
        } catch (error) {
            toast.error(error?.response?.data?.message || "Failed to update project", { id: "save-proj" });
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (project) setFormData(project);
    }, [project]);

    return (
        <div className="psettings-wrapper">
            {/* Project Details */}
            <div className="psettings-card">
                <h2 className="psettings-title">Project Details</h2>
                <form onSubmit={handleSubmit} className="psettings-form">
                    {/* Name */}
                    <div className="psettings-group">
                        <label className="psettings-label">Project Name</label>
                        <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="psettings-input" required />
                    </div>

                    {/* Description */}
                    <div className="psettings-group">
                        <label className="psettings-label">Description</label>
                        <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="psettings-input psettings-textarea" />
                    </div>

                    {/* Status & Priority */}
                    <div className="psettings-grid">
                        <div className="psettings-group">
                            <label className="psettings-label">Status</label>
                            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="psettings-input psettings-select" >
                                <option value="PLANNING">Planning</option>
                                <option value="ACTIVE">Active</option>
                                <option value="ON_HOLD">On Hold</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                        <div className="psettings-group">
                            <label className="psettings-label">Priority</label>
                            <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} className="psettings-input psettings-select" >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="psettings-grid">
                        <div className="psettings-group">
                            <label className="psettings-label">Start Date</label>
                            <input
                                type="date"
                                value={
                                    formData.start_date && !isNaN(new Date(formData.start_date))
                                        ? format(new Date(formData.start_date), "yyyy-MM-dd")
                                        : ""
                                }
                                onChange={(e) => setFormData({ ...formData, start_date: new Date(e.target.value) })}
                                className="psettings-input"
                            />
                        </div>
                        <div className="psettings-group">
                            <label className="psettings-label">End Date</label>
                            <input
                                type="date"
                                value={
                                    formData.end_date && !isNaN(new Date(formData.end_date))
                                        ? format(new Date(formData.end_date), "yyyy-MM-dd")
                                        : ""
                                }
                                onChange={(e) => setFormData({ ...formData, end_date: new Date(e.target.value) })}
                                className="psettings-input"
                            />
                        </div>
                    </div>

                    {/* Progress */}
                    <div className="psettings-group">
                        <div className="psettings-progress-header">
                            <label className="psettings-label psettings-label--no-margin">Progress</label>
                            <span className="psettings-progress-val">{formData.progress}%</span>
                        </div>
                        <input type="range" min="0" max="100" step="5" value={formData.progress} onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })} className="psettings-range" />
                    </div>

                    {/* Save Button */}
                    <div className="psettings-btn-wrap">
                        <Button type="submit" variant="primary" className="psettings-save-btn" disabled={isSubmitting}>
                            <Save size={16} /> {isSubmitting ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Team Members */}
            <div>
                <div className="psettings-card">
                    <div className="psettings-team-header">
                        <div>
                            <h2 className="psettings-title psettings-title--no-margin">Team Members</h2>
                            <p className="psettings-team-sub">{project.members.length} members in this project</p>
                        </div>
                        <button type="button" onClick={() => setIsDialogOpen(true)} className="psettings-add-btn">
                            <Plus size={16} />
                        </button>
                        <AddProjectMember isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
                    </div>

                    {/* Member List */}
                    {project.members.length > 0 ? (
                        <div className="psettings-member-list">
                            {project.members.map((member, index) => (
                                <div key={index} className="psettings-member">
                                    <div className="psettings-member-info">
                                        <div className="psettings-avatar">
                                            {member?.user?.email?.[0] || "?"}
                                        </div>
                                        <span className="psettings-mname">{member?.user?.email || "Unknown"}</span>
                                    </div>
                                    {project.team_lead === (member?.user?.id || member?.user?._id) && (
                                        <span className="psettings-lead-badge">
                                            Team Lead
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="psettings-empty">
                            <p>No team members added yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
