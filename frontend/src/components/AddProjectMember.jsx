import { useState } from "react";
import { Mail, UserPlus } from "lucide-react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import "./AddProjectMember.css";

const AddProjectMember = ({ isDialogOpen, setIsDialogOpen }) => {

    const [searchParams] = useSearchParams();

    const id = searchParams.get('id');

    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);

    const project = currentWorkspace?.projects.find((p) => p.id === id);
    const projectMembersEmails = project?.members.map((member) => member.user.email) || [];

    const [email, setEmail] = useState('');
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
    };

    if (!isDialogOpen) return null;

    return (
        <div className="addpm-overlay">
            <div className="addpm-card">
                {/* Header */}
                <div className="addpm-header">
                    <h2 className="addpm-title">
                        <UserPlus size={20} /> Add Member to Project
                    </h2>
                    {currentWorkspace && project && (
                        <p className="addpm-subtitle">
                            Adding to Project: <span className="addpm-subtitle-highlight">{project.name}</span>
                        </p>
                    )}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="addpm-form">
                    {/* Email */}
                    <div className="addpm-group">
                        <label htmlFor="email" className="addpm-label">
                            Email Address
                        </label>
                        <div className="addpm-input-wrap">
                            <Mail className="addpm-icon" size={16} />
                            {/* List All non project members from current workspace */}
                            <select value={email} onChange={(e) => setEmail(e.target.value)} className="addpm-select" required >
                                <option value="">Select a member</option>
                                {currentWorkspace?.members
                                    .filter((member) => !projectMembersEmails.includes(member.user.email))
                                    .map((member) => (
                                        <option key={member.user.id || member.user._id} value={member.user.email}> {member.user.email} </option>
                                    ))}
                            </select>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="addpm-footer">
                        <button type="button" onClick={() => setIsDialogOpen(false)} className="addpm-btn addpm-btn--cancel" >
                            Cancel
                        </button>
                        <button type="submit" disabled={isAdding || !currentWorkspace} className="addpm-btn addpm-btn--submit" >
                            {isAdding ? "Adding..." : "Add Member"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProjectMember;
