import React, { createContext, useContext, useState, useCallback } from 'react';
import ConfirmModal from '../components/ui/ConfirmModal';

const ConfirmContext = createContext();

export const useConfirm = () => {
    const context = useContext(ConfirmContext);
    if (!context) {
        throw new Error('useConfirm must be used within a ConfirmProvider');
    }
    return context;
};

export const ConfirmProvider = ({ children }) => {
    const [config, setConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        type: 'danger',
        onConfirm: () => {},
    });

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            setConfig({
                isOpen: true,
                title: options.title || 'Confirm Action',
                message: options.message || 'Are you sure?',
                confirmText: options.confirmText || 'Confirm',
                cancelText: options.cancelText || 'Cancel',
                type: options.type || 'danger',
                onConfirm: () => {
                    resolve(true);
                },
                onClose: () => {
                    setConfig(prev => ({ ...prev, isOpen: false }));
                    resolve(false);
                }
            });
        });
    }, []);

    const handleClose = () => {
        setConfig(prev => ({ ...prev, isOpen: false }));
        // The promise resolver for 'false' is handled in the 'onClose' set during the call
        if (config.onClose) config.onClose();
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            <ConfirmModal 
                isOpen={config.isOpen}
                onClose={handleClose}
                onConfirm={config.onConfirm}
                title={config.title}
                message={config.message}
                confirmText={config.confirmText}
                cancelText={config.cancelText}
                type={config.type}
            />
        </ConfirmContext.Provider>
    );
};
