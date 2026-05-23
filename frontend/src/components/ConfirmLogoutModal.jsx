import React from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { LogOut } from 'lucide-react';

const ConfirmLogoutModal = ({ isOpen, onClose, onConfirm }) => {
    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title="Sign Out" 
            size="sm"
        >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '10px 0' }}>
                <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-danger-light)',
                    color: 'var(--color-danger)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px'
                }}>
                    <LogOut size={24} />
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>Ready to leave?</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
                    You are about to sign out from your Nexus session. You will need to log in again to access your workspaces.
                </p>
                <div style={{ display: 'flex', gap: '12px', width: '100%', justifyContent: 'center' }}>
                    <Button variant="outline" onClick={onClose} fullWidth>Cancel</Button>
                    <Button variant="danger" onClick={onConfirm} leftIcon={<LogOut size={16} />} fullWidth>Sign Out</Button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmLogoutModal;
