import { useState } from "react";
import { Mail, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { inviteMember } from "../api/workspace";
import { fetchWorkspace } from "../features/workspaceSlice";
import toast from "react-hot-toast";
import Button from "./ui/Button";
import "./InviteMemberDialog.css";

const InviteMemberDialog = ({ isDialogOpen, setIsDialogOpen }) => {
    const dispatch = useDispatch();
    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        role: "member",
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentWorkspace?._id) return;

        setIsSubmitting(true);
        try {
            const response = await inviteMember(currentWorkspace._id, formData);
            toast.success(response.data?.message || "Invitation sent successfully!");
            setIsDialogOpen(false);
            setFormData({ email: "", role: "member" });
            dispatch(fetchWorkspace(currentWorkspace._id));
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to send invitation");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isDialogOpen) return null;

    return (
        <div className="imd-overlay" onClick={(e) => { if(e.target === e.currentTarget) setIsDialogOpen(false)}}>
            <div className="imd-content">
                {/* Header */}
                <div className="imd-header">
                    <h2 className="imd-title">
                        <UserPlus size={20} /> Invite Team Member
                    </h2>
                    {currentWorkspace && (
                        <p className="imd-subtitle">
                            Inviting to workspace: <span>{currentWorkspace.name}</span>
                        </p>
                    )}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="imd-form">
                    {/* Email */}
                    <div className="imd-group">
                        <label htmlFor="email" className="imd-label">
                            Email Address
                        </label>
                        <div className="imd-input-wrap">
                            <Mail className="imd-icon" size={16} />
                            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Enter email address" className="imd-input" required />
                        </div>
                    </div>

                    {/* Role */}
                    <div className="imd-group">
                        <label className="imd-label">Role</label>
                        <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="imd-select" >
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    {/* Footer */}
                    <div className="imd-footer">
                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" disabled={isSubmitting || !currentWorkspace}>
                            {isSubmitting ? "Sending..." : "Send Invitation"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InviteMemberDialog;
