import React, { forwardRef } from 'react';
import './Select.css';
import { ChevronDown } from 'lucide-react';

/**
 * Select Primitive
 * @param {Array} options - Array of { value, label } objects
 * @param {string} error - Error message
 */
const Select = forwardRef(({
  options = [],
  error,
  className = '',
  disabled,
  ...props
}, ref) => {
  const baseClass = 'select-container';
  const disabledClass = disabled ? 'select-container--disabled' : '';
  const errorClass = error ? 'select-container--error' : '';

  const classes = [baseClass, disabledClass, errorClass, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="select-wrapper">
      <div className={classes}>
        <select
          ref={ref}
          className="select__field"
          disabled={disabled}
          {...props}
        >
          {options.map((opt, i) => (
            <option key={i} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="select__icon">
          <ChevronDown size={16} />
        </div>
      </div>
      {error && <span className="select__error-msg">{error}</span>}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
