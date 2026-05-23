import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle, Info, HelpCircle } from 'lucide-react';

const ConfirmModal = ({ 
    isOpen, 
    onClose, 
    onConfirm, 
    title = 'Confirm Action', 
    message = 'Are you sure you want to proceed?', 
    confirmText = 'Confirm', 
    cancelText = 'Cancel',
    type = 'danger' // 'danger', 'info', 'warning'
}) => {
    
    const getIcon = () => {
        switch (type) {
            case 'danger': return <AlertTriangle size={24} className="text-red-500" />;
            case 'warning': return <AlertTriangle size={24} className="text-amber-500" />;
            case 'info': return <Info size={24} className="text-blue-500" />;
            default: return <HelpCircle size={24} className="text-primary-500" />;
        }
    };

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={title} 
            size="sm"
        >
            <div className="confirm-modal-content" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                    <div style={{ padding: '8px', borderRadius: '12px', backgroundColor: 'var(--color-surface-2)', display: 'flex' }}>
                        {getIcon()}
                    </div>
                    <div style={{ flex: 1 }}>
                        <p style={{ color: 'var(--color-text-secondary)', fontSize: '15px', lineHeight: '1.5', margin: 0 }}>
                            {message}
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                    <Button variant="ghost" onClick={onClose}>
                        {cancelText}
                    </Button>
                    <Button 
                        variant={type === 'danger' ? 'danger' : 'primary'} 
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
