import { useState, useEffect } from "react";
import { 
    X, 
    Layout, 
    AlignLeft, 
    Calendar, 
    Flag, 
    Users, 
    Plus, 
    Target, 
    Shield,
    Smile,
    Rocket,
    Briefcase,
    Hexagon,
    Layers,
    Cpu
} from "lucide-react";
import Spinner from "./ui/Spinner";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { createProject } from "../api/project";
import { fetchWorkspace } from "../features/workspaceSlice";
import Modal from "./ui/Modal";
import Input from "./ui/Input";
import Button from "./ui/Button";
import Badge from "./ui/Badge";
import Avatar from "./ui/Avatar";
import "./CreateProjectDialog.css";

const CreateProjectDialog = ({ isDialogOpen, setIsDialogOpen, onProjectCreated }) => {
    const dispatch = useDispatch();
    const { currentWorkspace } = useSelector((state) => state.workspace);

    const ICON_OPTIONS = [
        { name: 'Hexagon', component: Hexagon },
        { name: 'Briefcase', component: Briefcase },
        { name: 'Layers', component: Layers },
        { name: 'Rocket', component: Rocket },
        { name: 'Cpu', component: Cpu }
    ];

    const blank = {
        name: "",
        description: "",
        status: "PLANNING",
        priority: "MEDIUM",
        start_date: "",
        end_date: "",
        team_members: [],
        team_lead: "",
        emoji: "Hexagon",
        color: "#F97316"
    };

    const [formData, setFormData] = useState(blank);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentWorkspace?._id) {
            toast.error("Please create or select a workspace first.");
            return;
        }
        setIsSubmitting(true);
        try {
            const mappedPayload = {
                ...formData,
                startDate: formData.start_date,
                dueDate: formData.end_date,
                priority: formData.priority.toLowerCase(),
                status: formData.status === 'PLANNING' ? 'active' : (formData.status === 'ON_HOLD' ? 'on-hold' : formData.status.toLowerCase())
            };
            await createProject(currentWorkspace._id, mappedPayload);
            toast.success("Project launched successfully!");
            setIsDialogOpen(false);
            setFormData(blank);
            dispatch(fetchWorkspace(currentWorkspace._id));
            if (onProjectCreated) onProjectCreated();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to create project");
        } finally {
            setIsSubmitting(false);
        }
    };

    const removeTeamMember = (email) =>
        setFormData((p) => ({
            ...p,
            team_members: p.team_members.filter((m) => m !== email),
        }));

    const statusOptions = ['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED'];
    const priorityOptions = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

    return (
        <Modal 
            isOpen={isDialogOpen} 
            onClose={() => setIsDialogOpen(false)}
            title="Launch New Project"
            size="lg"
        >
            <form onSubmit={handleSubmit} className="create-project-form">
                <div className="form-grid">
                    {/* Left Column */}
                    <div className="form-column">
                        <div className="form-section-title">
                            <Layout size={16} /> 
                            <span>Core Identity</span>
                        </div>
                        
                        <div className="emoji-name-row">
                            <div className="icon-selector-group">
                                {ICON_OPTIONS.map(IconOpt => (
                                    <button
                                        key={IconOpt.name}
                                        type="button"
                                        className={`icon-opt-btn ${formData.emoji === IconOpt.name ? 'icon-opt-btn--active' : ''}`}
                                        onClick={() => setFormData({...formData, emoji: IconOpt.name})}
                                        title={IconOpt.name}
                                    >
                                        <IconOpt.component size={18} strokeWidth={formData.emoji === IconOpt.name ? 2.5 : 2} />
                                    </button>
                                ))}
                            </div>
                            <Input
                                label="Project Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Phoenix Refactor"
                                required
                                fullWidth
                            />
                        </div>

                        <Input
                            label="Objective Description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="What's the mission?"
                            multiline
                            rows={4}
                            fullWidth
                        />

                        <div className="date-row">
                            <Input
                                label="Start Date"
                                type="date"
                                value={formData.start_date}
                                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                fullWidth
                            />
                            <Input
                                label="End Date"
                                type="date"
                                value={formData.end_date}
                                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                fullWidth
                            />
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="form-column">
                        <div className="form-section-title">
                            <Target size={16} /> 
                            <span>Strategy & Team</span>
                        </div>

                        <div className="pill-selection-group">
                            <label className="selection-label">Project Status</label>
                            <div className="pill-row">
                                {statusOptions.map(opt => (
                                    <button 
                                        key={opt}
                                        type="button"
                                        className={`selection-pill ${formData.status === opt ? 'pill--active' : ''}`}
                                        onClick={() => setFormData({...formData, status: opt})}
                                    >
                                        {opt.replace('_', ' ')}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pill-selection-group">
                            <label className="selection-label">Priority Level</label>
                            <div className="pill-row">
                                {priorityOptions.map(opt => (
                                    <button 
                                        key={opt}
                                        type="button"
                                        className={`selection-pill ${formData.priority === opt ? 'pill--active' : ''}`}
                                        onClick={() => setFormData({...formData, priority: opt})}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="team-governance">
                            <label className="selection-label">Lead & Collaborators</label>
                            <select
                                className="form-select"
                                value={formData.team_lead}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    team_lead: e.target.value,
                                    team_members: e.target.value
                                        ? [...new Set([...formData.team_members, e.target.value])]
                                        : formData.team_members,
                                })}
                            >
                                <option value="">Assign Project Lead</option>
                                {currentWorkspace?.members?.map((m) => (
                                    <option key={m.user.email} value={m.user.email}>
                                        {m.user.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                className="form-select mt-2"
                                onChange={(e) => {
                                    if (e.target.value && !formData.team_members.includes(e.target.value))
                                        setFormData((p) => ({ ...p, team_members: [...p.team_members, e.target.value] }));
                                    e.target.value = "";
                                }}
                            >
                                <option value="">Add Members</option>
                                {currentWorkspace?.members
                                    ?.filter((m) => !formData.team_members.includes(m.user.email))
                                    .map((m) => (
                                        <option key={m.user.email} value={m.user.email}>
                                            {m.user.name}
                                        </option>
                                    ))}
                            </select>

                            <div className="selected-members-stack">
                                {formData.team_members.map((email) => {
                                    const member = currentWorkspace?.members?.find((m) => m.user.email === email);
                                    return (
                                        <div key={email} className="member-chip">
                                            <Avatar name={member?.user?.name} size="xs" />
                                            <span className="chip-name">{member?.user?.name}</span>
                                            <button type="button" className="chip-remove" onClick={() => removeTeamMember(email)}>
                                                <X size={10} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="form-footer">
                    <div className="footer-status">
                        <Shield size={14} />
                        <span>Secure Project Initialization</span>
                    </div>
                    <div className="footer-btns">
                        <Button variant="outline" type="button" onClick={() => setIsDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? <Spinner variant="button" size="sm" /> : 'Create Project'}
                        </Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default CreateProjectDialog;