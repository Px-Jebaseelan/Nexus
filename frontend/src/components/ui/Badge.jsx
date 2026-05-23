import React from 'react';
import './Badge.css';

/**
 * Badge Primitive
 * @param {string} variant - status, priority, label, count
 * @param {string} color - Used to map directly to CSS variables (e.g. success, warning, danger, info, brand, todo, inprogress, urgent, etc)
 * @param {string} size - sm, md
 * @param {boolean} dot - If true, rendering a small status dot next to text
 */
const Badge = ({
  children,
  variant = 'status',
  color = 'info',
  size = 'md',
  dot = false,
  className = '',
  ...props
}) => {
  const baseClass = 'badge';
  const variantClass = `badge--${variant}`;
  const sizeClass = `badge--${size}`;
  const colorClass = `badge-color--${color}`;
  
  const classes = [baseClass, variantClass, sizeClass, colorClass, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...props}>
      {dot && <span className="badge__dot" />}
      <span className="badge__content">{children}</span>
    </span>
  );
};

export default Badge;
