import React, { useState, forwardRef } from 'react';
import './Input.css';

/**
 * Input Primitive with Floating Label
 * @param {string} label - Input label
 * @param {string} error - Error message
 * @param {React.ReactNode} icon - Optional left icon
 */
const Input = forwardRef(({
  label,
  error,
  type = 'text',
  icon,
  className = '',
  id,
  value,
  defaultValue,
  onBlur,
  onFocus,
  onChange,
  multiline,
  fullWidth,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [internalValue, setInternalValue] = useState(value || defaultValue || '');

  const hasValue = internalValue.toString().length > 0;

  const handleBlur = (e) => {
    setIsFocused(false);
    if (onBlur) onBlur(e);
  };

  const handleFocus = (e) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const containerClasses = [
    'input-group',
    `input-group--${type}`,
    isFocused ? 'input-group--focused' : '',
    hasValue ? 'input-group--has-value' : '',
    error ? 'input-group--error' : '',
    icon ? 'input-group--has-icon' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClasses}>
      {label && (
        <label htmlFor={id} className="input-field-label">
          {label}
        </label>
      )}
      <div className="input-field-wrapper">
        {icon && <span className="input-field-icon">{icon}</span>}
        {multiline ? (
          <textarea
            ref={ref}
            id={id}
            className="input-field-control"
            value={value}
            defaultValue={defaultValue}
            onBlur={handleBlur}
            onFocus={handleFocus}
            onChange={(e) => {
              setInternalValue(e.target.value);
              if (onChange) onChange(e);
            }}
            style={{ resize: 'vertical', minHeight: '80px', paddingTop: '12px' }}
            {...props}
          />
        ) : (
          <input
            ref={ref}
            id={id}
            type={type}
            className="input-field-control"
            value={value}
            defaultValue={defaultValue}
            onBlur={handleBlur}
            onFocus={handleFocus}
            onChange={(e) => {
              setInternalValue(e.target.value);
              if (onChange) onChange(e);
            }}
            {...props}
          />
        )}
      </div>
      {error && <span className="input-field-error">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
