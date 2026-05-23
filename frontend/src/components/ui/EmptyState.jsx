import React from 'react';
import './EmptyState.css';
import Button from './Button';

/**
 * EmptyState Primitive
 * @param {React.ReactNode} illustration - SVG or image element
 * @param {string} title - Primary text
 * @param {string} description - Secondary text
 * @param {object} action - { label: string, onClick: function, icon: node }
 */
const EmptyState = ({
  illustration,
  title,
  description,
  action,
  className = '',
}) => {
  return (
    <div className={`empty-state ${className}`}>
      {illustration && <div className="empty-state__img">{illustration}</div>}
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__desc">{description}</p>}
      {action && (
        <div className="empty-state__action">
          <Button onClick={action.onClick} leftIcon={action.icon}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
