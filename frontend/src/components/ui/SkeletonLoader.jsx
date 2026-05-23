import React from 'react';
import './SkeletonLoader.css';

/**
 * Skeleton Loader Primitive
 * @param {string} variant - text, card, avatar, table-row
 */
const SkeletonLoader = ({
  variant = 'text',
  className = '',
  style,
}) => {
  const classes = `skeleton skeleton--${variant} ${className}`;

  if (variant === 'table-row') {
    return (
      <div className={classes}>
        <div className="skeleton__cell skeleton__cell--30" />
        <div className="skeleton__cell skeleton__cell--20" />
        <div className="skeleton__cell skeleton__cell--15" />
        <div className="skeleton__cell skeleton__cell--35" />
      </div>
    );
  }
  
  if (variant === 'card') {
    return (
      <div className={classes}>
        <div className="skeleton__img" />
        <div className="skeleton__line skeleton__line--80" />
        <div className="skeleton__line skeleton__line--60" />
      </div>
    );
  }

  return <div className={classes} />;
};

export default SkeletonLoader;
