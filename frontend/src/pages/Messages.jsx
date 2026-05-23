import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { UserPlus, MessageCircle } from 'lucide-react';
import {
    fetchConversations,
    fetchMessagesById,
    createOrFetchConversation,
    setCurrentConversation,
    markAsRead
} from '../features/messagesSlice';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MessagesPanel from '../components/MessagesPanel';
import './Messages.css';

const Messages = () => {
    const dispatch = useDispatch();
    const { user } = useSelector(state => state.auth);
    const { currentWorkspace } = useSelector(state => state.workspace);
    const { conversations } = useSelector(state => state.messages);
    const [search, setSearch] = useState('');
    const [showUsers, setShowUsers] = useState(false);
    const [workspaceUsers, setWorkspaceUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadConversations = async () => {
            try {
                await dispatch(fetchConversations()).unwrap();
            } catch (error) {
                console.error('Failed to load conversations:', error);
                toast.error('Failed to load conversations');
            }
        };
        loadConversations();
    }, [dispatch]);

    const handleSelectConversation = (conv) => {
        dispatch(setCurrentConversation(conv));
        dispatch(fetchMessagesById({ conversationId: conv._id }));
        dispatch(markAsRead(conv._id));
    };

    // Extract all users from workspace members
    useEffect(() => {
        if (currentWorkspace?.members) {
            const users = currentWorkspace.members
                .filter(m => m.user._id !== user._id)
                .map(m => m.user);
            setWorkspaceUsers(users);
        }
    }, [currentWorkspace, user._id]);

    const handleStartConversation = async (userId) => {
        setLoading(true);
        try {
            const action = await dispatch(createOrFetchConversation(userId)).unwrap();
            dispatch(setCurrentConversation(action));
            setShowUsers(false);
            toast.success(`Conversation started with ${action.otherParticipants[0].name}`);
        } catch (err) {
            toast.error(err || 'Failed to start conversation');
        } finally {
            setLoading(false);
        }
    };

    const filteredConversations = conversations.filter(conv =>
        conv.name.toLowerCase().includes(search.toLowerCase())
    );

    const filteredUsers = workspaceUsers.filter(user =>
        user.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="messages-page">
            <header className="messages-page-header">
                <div>
                    <h1 className="page-title">Messages</h1>
                    <p className="page-subtitle">Collaborate and communicate with your team</p>
                </div>
                <Button
                    variant="primary"
                    leftIcon={<UserPlus size={18} />}
                    onClick={() => setShowUsers(!showUsers)}
                >
                    New Chat
                </Button>
            </header>

            <div className="messages-page-layout">
                {/* Conversations Sidebar */}
                <div className="messages-sidebar">
                    {showUsers && (
                        <section className="start-chat-section">
                            <header className="section-header">
                                <h2>Select a team member</h2>
                                <button
                                    className="close-btn"
                                    onClick={() => setShowUsers(false)}
                                >
                                    ✕
                                </button>
                            </header>

                            <div className="search-box">
                                <Input
                                    placeholder="Search team members..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    fullWidth
                                />
                            </div>

                        <div className="users-grid">
                            {filteredUsers.length === 0 ? (
                                <div className="empty-state">
                                    <MessageCircle size={48} opacity={0.2} />
                                    <p>No team members found</p>
                                </div>
                            ) : (
                                filteredUsers.map(member => (
                                    <div key={member._id} className="user-card">
                                        <Avatar name={member.name} src={member.avatar} size="lg" />
                                        <h3>{member.name}</h3>
                                        <p>{member.email}</p>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            fullWidth
                                            onClick={() => handleStartConversation(member._id)}
                                            disabled={loading}
                                        >
                                            {loading ? 'Starting...' : 'Chat'}
                                        </Button>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                    )}

                    {!showUsers && (
                        <section className="conversations-section">
                            <header className="section-header">
                                <h2>Your Conversations</h2>
                                <span className="count-badge">{conversations.length}</span>
                            </header>

                            {conversations.length === 0 ? (
                                <div className="empty-state" style={{ padding: '32px 0' }}>
                                    <MessageCircle size={48} opacity={0.15} />
                                    <h3>No conversations</h3>
                                    <p style={{ fontSize: '12px' }}>Start chatting with your team</p>
                                </div>
                            ) : (
                                <div className="conversations-list">
                                {filteredConversations.map(conv => (
                                    <div 
                                        key={conv._id} 
                                        className="conv-item"
                                        onClick={() => handleSelectConversation(conv)}
                                    >
                                        <Avatar name={conv.name} size="sm" />
                                        <div className="conv-item-info">
                                            <h4>{conv.name}</h4>
                                            <p>{conv.lastMessage?.content || 'No messages yet'}</p>
                                        </div>
                                    </div>
                                ))}
                                </div>
                            )}
                        </section>
                    )}
                </div>

                {/* Chat Panel */}
                <div className="messages-chat-area">
                    <MessagesPanel visible={true} onStartChat={() => setShowUsers(true)} hideLeftSidebar={true} />
                </div>
            </div>
        </div>
    );
};

export default Messages;
