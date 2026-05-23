import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    Search,
    MoreVertical,
    Trash2,
    Archive,
    Info,
    Smile,
    Paperclip,
    X,
    UserPlus,
    Users,
    CheckCheck,
    Loader
} from 'lucide-react';
import {
    fetchConversations,
    createOrFetchConversation,
    fetchMessagesById,
    sendNewMessage,
    markAsRead,
    removeMessage,
    archiveChat,
    setCurrentConversation,
    clearError
} from '../features/messagesSlice';
import { useConfirm } from '../hooks/ConfirmProvider';
import Avatar from './ui/Avatar';
import Button from './ui/Button';
import Input from './ui/Input';
import './MessagesPanel.css';

const MessagesPanel = ({ visible = true, onClose, onStartChat, hideLeftSidebar = false }) => {
    const dispatch = useDispatch();
    const confirm = useConfirm();
    const { user } = useSelector(state => state.auth);
    const { conversations, currentConversation, currentMessages, loading, error } = useSelector(state => state.messages);
    const [search, setSearch] = useState('');
    const [messageInput, setMessageInput] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [selectedConv, setSelectedConv] = useState(null);
    const [showInfo, setShowInfo] = useState(false);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const messagesEndRef = useRef(null);
    const moreMenuRef = useRef(null);

    const MAX_MESSAGE_LENGTH = 5000;

    useEffect(() => {
        dispatch(fetchConversations());
    }, [dispatch]);

    // Close more dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
                setShowMoreMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch when selectedConv changes via internal sidebar (embedded panel mode)
    useEffect(() => {
        if (selectedConv?._id && selectedConv._id !== currentConversation?._id) {
            dispatch(setCurrentConversation(selectedConv));
            dispatch(fetchMessagesById({ conversationId: selectedConv._id }));
            dispatch(markAsRead(selectedConv._id));
        }
    }, [selectedConv, dispatch, currentConversation?._id]);

    // Fetch when currentConversation is set externally (e.g. from Messages.jsx click)
    useEffect(() => {
        if (currentConversation?._id) {
            dispatch(fetchMessagesById({ conversationId: currentConversation._id }));
        }
    }, [currentConversation?._id, dispatch]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [currentMessages]);

    const handleSendMessage = async () => {
        if (!messageInput.trim() || !currentConversation || isSending) return;

        setIsSending(true);
        try {
            await dispatch(sendNewMessage({
                conversationId: currentConversation._id,
                content: messageInput
            })).unwrap();
            setMessageInput('');
        } catch (err) {
            toast.error(err || 'Failed to send message');
        } finally {
            setIsSending(false);
        }
    };

    const handleDeleteMessage = async (messageId) => {
        const confirmed = await confirm({
            title: 'Delete Message',
            message: 'Are you sure you want to delete this message? This action cannot be undone.',
            confirmText: 'Delete',
            type: 'danger'
        });

        if (confirmed) {
            try {
                await dispatch(removeMessage(messageId)).unwrap();
                toast.success('Message deleted');
            } catch (err) {
                toast.error(err || 'Failed to delete message');
            }
        }
    };

    const handleArchive = async () => {
        if (!currentConversation) return;
        try {
            await dispatch(archiveChat(currentConversation._id)).unwrap();
            toast.success('Conversation archived');
            setShowMoreMenu(false);
        } catch (err) {
            toast.error('Failed to archive conversation');
        }
    };

    const filteredConversations = conversations.filter(conv =>
        conv.name.toLowerCase().includes(search.toLowerCase())
    );

    if (!visible) return null;

    return (
        <div className="messages-panel">
            {/* Sidebar */}
            {!hideLeftSidebar && (
            <aside className="messages-sidebar">
                <header className="messages-header">
                    <h2>Messages</h2>
                    <button className="messages-close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </header>

                {/* Search */}
                <div className="messages-search">
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="Search conversations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="messages-search-input"
                    />
                </div>

                {/* Conversations List */}
                <div className="conversations-list">
                    {filteredConversations.length === 0 ? (
                        <div className="empty-state">
                            <Smile size={40} opacity={0.3} />
                            <p>No conversations yet</p>
                        </div>
                    ) : (
                        filteredConversations.map(conv => (
                            <motion.div
                                key={conv._id}
                                whileHover={{ x: 4 }}
                                className={`conversation-item ${selectedConv?._id === conv._id ? 'active' : ''}`}
                                onClick={() => setSelectedConv(conv)}
                            >
                                <Avatar name={conv.name} size="sm" />
                                <div className="conv-info">
                                    <p className="conv-name">{conv.name}</p>
                                    <p className="conv-preview">
                                        {conv.lastMessage?.content || 'No messages yet'}
                                    </p>
                                </div>
                                {conv.lastMessageAt && (
                                    <span className="conv-time">
                                        {new Date(conv.lastMessageAt).toLocaleDateString()}
                                    </span>
                                )}
                            </motion.div>
                        ))
                    )}
                </div>
            </aside>
            )}

            {/* Chat Area */}
            <main className="messages-chat">
                {currentConversation ? (
                    <>
                        {/* Chat Header */}
                        <header className="chat-header">
                            <div className="chat-header-left">
                                <Avatar name={currentConversation.name} size="sm" />
                                <div>
                                    <h3>{currentConversation.name}</h3>
                                    <p className="chat-status">Active now</p>
                                </div>
                            </div>
                            <div className="chat-header-actions">
                                <button
                                    className={`icon-btn ${showInfo ? 'btn--active' : ''}`}
                                    title="Conversation Info"
                                    onClick={() => { setShowInfo(v => !v); setShowMoreMenu(false); }}
                                >
                                    <Info size={18} />
                                </button>
                                <div className="more-menu-wrapper" ref={moreMenuRef}>
                                    <button
                                        className={`icon-btn ${showMoreMenu ? 'btn--active' : ''}`}
                                        title="More options"
                                        onClick={() => { setShowMoreMenu(v => !v); setShowInfo(false); }}
                                    >
                                        <MoreVertical size={18} />
                                    </button>
                                    {showMoreMenu && (
                                        <div className="more-dropdown">
                                            <button className="more-dropdown-item" onClick={handleArchive}>
                                                <Archive size={15} /> Archive Chat
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </header>

                        {/* Info Panel */}
                        {showInfo && (
                            <div className="chat-info-panel">
                                <div className="info-avatar">
                                    <Avatar name={currentConversation.name} size="lg" />
                                </div>
                                <h4>{currentConversation.name}</h4>
                                <p className="info-meta">
                                    <Users size={13} />
                                    {currentConversation.participants?.length || 2} participants
                                </p>
                                <p className="info-meta">
                                    <CheckCheck size={13} />
                                    {currentMessages.length} messages in this conversation
                                </p>
                            </div>
                        )}

                        {/* Messages */}
                        <div className="messages-container">
                            {loading ? (
                                <div className="loading-state">
                                    <div className="spinner" />
                                    <p>Loading messages...</p>
                                </div>
                            ) : currentMessages.length === 0 ? (
                                <div className="empty-messages">
                                    <Smile size={48} opacity={0.2} />
                                    <p>No messages yet. Start the conversation!</p>
                                </div>
                            ) : (
                                <AnimatePresence>
                                    {currentMessages.map((msg, idx) => {
                                        const isOwn = msg.sender._id === user._id;
                                        const prevMsg = currentMessages[idx - 1];
                                        const showAvatar = !prevMsg || prevMsg.sender._id !== msg.sender._id;

                                        return (
                                            <motion.div
                                                key={msg._id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`message-group ${isOwn ? 'own' : ''}`}
                                            >
                                                <div className="message-content">
                                                    {showAvatar && !isOwn && (
                                                        <Avatar name={msg.sender.name} size="xs" />
                                                    )}
                                                    <div className="message-bubble">
                                                        {msg.edited && (
                                                            <span className="msg-edited">(edited)</span>
                                                        )}
                                                        <p>{msg.content}</p>
                                                        <span className="msg-time">
                                                            {new Date(msg.createdAt).toLocaleTimeString([], {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </span>
                                                        {isOwn && msg.readBy?.length > 1 && (
                                                            <span className="msg-read">✓✓</span>
                                                        )}
                                                    </div>
                                                    {isOwn && (
                                                        <button
                                                            className="msg-delete-btn"
                                                            onClick={() => handleDeleteMessage(msg._id)}
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </AnimatePresence>
                            )}
                        </div>

                        {/* Message Input */}
                        <footer className="message-input-area">
                            <div className="input-actions">
                                <button className="action-btn" title="Emoji">
                                    <Smile size={20} />
                                </button>
                                <button className="action-btn" title="Attachment">
                                    <Paperclip size={20} />
                                </button>
                            </div>
                            <div className="message-input-wrapper">
                                <input
                                    type="text"
                                    placeholder="Type a message..."
                                    value={messageInput}
                                    onChange={(e) => setMessageInput(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                                    onKeyPress={(e) => e.key === 'Enter' && !isSending && handleSendMessage()}
                                    maxLength={MAX_MESSAGE_LENGTH}
                                    className="message-input"
                                    disabled={isSending}
                                />
                                {messageInput.length > 0 && (
                                    <div className={`char-counter ${messageInput.length > MAX_MESSAGE_LENGTH * 0.9 ? 'warning' : ''}`}>
                                        {messageInput.length}/{MAX_MESSAGE_LENGTH}
                                    </div>
                                )}
                            </div>
                            <button
                                className="send-btn"
                                onClick={handleSendMessage}
                                disabled={!messageInput.trim() || isSending}
                                title={isSending ? 'Sending...' : 'Send message'}
                            >
                                {isSending ? <Loader size={20} className="animate-spin" /> : <Send size={20} />}
                            </button>
                        </footer>
                    </>
                ) : (
                    <div className="no-conversation">
                        <Smile size={64} opacity={0.2} />
                        <h3>Start a new conversation</h3>
                        <p>Select a team member to begin messaging</p>
                        {onStartChat && (
                            <button 
                                className="start-chat-btn"
                                onClick={onStartChat}
                                style={{
                                    marginTop: '16px',
                                    padding: '12px 24px',
                                    backgroundColor: '#F97316',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontSize: '14px'
                                }}
                            >
                                <UserPlus size={16} />
                                New Chat
                            </button>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default MessagesPanel;
