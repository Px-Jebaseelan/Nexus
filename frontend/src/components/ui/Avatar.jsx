import React from 'react';
import { User } from 'lucide-react';
import './Avatar.css';

/**
 * Avatar Primitive
 * @param {string} src - Image URL
 * @param {string} name - User's name
 * @param {string} size - xs, sm, md, lg
 * @param {boolean} online - Shows online status dot
 * @param {boolean} stacked - For overlapping stacks
 * @param {boolean} showInitials - Show initials instead of default icon (default: false)
 */
const Avatar = ({
  src,
  name = '',
  size = 'md',
  online = false,
  stacked = false,
  className = '',
  showInitials = false,
  ...props
}) => {
  const getInitials = (n) => {
    return n.split(' ').map(i => i[0]).join('').toUpperCase().slice(0, 2);
  };

  const getHashColor = (str) => {
    const colors = ['#F97316', '#8B5CF6', '#10B981', '#3B82F6', '#EF4444', '#EC4899'];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const initials = getInitials(name);
  const bgColor = getHashColor(name || 'User');

  const containerClasses = [
    'avatar-item',
    `avatar-item--${size}`,
    stacked ? 'avatar-item--stacked' : '',
    className
  ].filter(Boolean).join(' ');

  const getIconSize = () => {
    switch(size) {
      case 'xs': return 12;
      case 'sm': return 14;
      case 'md': return 18;
      case 'lg': return 24;
      default: return 18;
    }
  };

  return (
    <div className={containerClasses} title={name} {...props}>
      <div 
        className="avatar-circle" 
        style={!src ? { backgroundColor: bgColor } : {}}
      >
        {src ? (
          <img src={src} alt={name} className="avatar-img" />
        ) : showInitials && initials ? (
          <span className="avatar-initials">{initials}</span>
        ) : (
          <User size={getIconSize()} className="avatar-default-icon" strokeWidth={2.5} />
        )}
      </div>
      {online && <span className="avatar-status-dot" />}
    </div>
  );
};

export default Avatar;
