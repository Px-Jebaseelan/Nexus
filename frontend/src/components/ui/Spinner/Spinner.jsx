import React from 'react';
import styles from './Spinner.module.css';

/**
 * Flagship Spinner Component
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {string} variant - 'default' | 'dots' | 'skeleton' | 'overlay' | 'button'
 * @param {string} label - Accessibility label
 * @param {string} className - Override classes
 */
const Spinner = ({ 
  size = 'md', 
  variant = 'default', 
  label = 'Loading...', 
  className = '',
  ...props 
}) => {
  const containerClasses = [
    styles.spinnerContainer,
    styles[`spinner--${size}`],
    styles[`spinner--${variant}`],
    className
  ].join(' ');

  if (variant === 'overlay') {
    return (
      <div className={styles.spinnerOverlay} role="status" aria-busy="true" aria-label={label}>
        <div className={containerClasses}>
          <div className={styles.spinnerCore} />
        </div>
      </div>
    );
  }

  if (variant === 'dots') {
    return (
      <div className={containerClasses} role="status" aria-label={label} {...props}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    );
  }

  if (variant === 'skeleton') {
    return (
      <div className={containerClasses} role="status" aria-label={label} {...props}>
        <div className={styles.skeletonShimmer} />
      </div>
    );
  }

  return (
    <div className={containerClasses} role="status" aria-label={label} {...props}>
      <div className={styles.spinnerCore} />
    </div>
  );
};

export default Spinner;
