import React, { useEffect, useState } from 'react';
import './ProgressBar.css';

/**
 * ProgressBar Primitive
 * @param {number} value - Progress percentage (0-100)
 * @param {string} size - sm, md, lg
 * @param {boolean} showLabel - Display percentage text
 * @param {boolean} animated - width transition on mount
 * @param {boolean} striped - animated striped variant
 */
const ProgressBar = ({
  value = 0,
  size = 'md',
  showLabel = false,
  animated = true,
  striped = false,
  className = '',
}) => {
  const [width, setWidth] = useState(animated ? 0 : value);
  const boundedValue = Math.min(100, Math.max(0, value));

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => {
        setWidth(boundedValue);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setWidth(boundedValue);
    }
  }, [boundedValue, animated]);

  return (
    <div className={`progress-container ${className}`}>
      {showLabel && (
        <div className="progress-header">
          <span className="progress-label">{Math.round(boundedValue)}%</span>
        </div>
      )}
      <div className={`progress-track progress-track--${size}`}>
        <div
          className={`progress-fill ${striped ? 'progress-fill--striped' : ''}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
