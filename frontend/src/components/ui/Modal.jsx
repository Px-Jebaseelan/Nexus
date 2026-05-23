import React, { useEffect, useRef } from 'react';
import './Modal.css';
import { X } from 'lucide-react';

/**
 * Modal Primitive
 * @param {boolean} isOpen 
 * @param {function} onClose 
 * @param {string} size - sm, md, lg, xl, fullscreen
 * @param {string} title
 */
const Modal = ({
  isOpen,
  onClose,
  size = 'md',
  title,
  children,
  className = '',
  closeOnOverlayClick = true
}) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={closeOnOverlayClick ? onClose : undefined}>
      <div 
        className={`modal modal--${size} ${className}`} 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        ref={modalRef}
      >
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>
        <div className="modal__content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
