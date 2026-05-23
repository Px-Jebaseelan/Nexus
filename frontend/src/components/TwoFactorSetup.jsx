import { useState, useEffect } from 'react';
import { X, Copy, Download, AlertCircle, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import { getTwoFactorSetup, confirmTwoFactor } from '../api/twoFactor';
import './TwoFactorSetup.css';

const TwoFactorSetup = ({ onClose, onComplete }) => {
    const [step, setStep] = useState('loading'); // loading, qr, verify, backup, complete
    const [qrCode, setQrCode] = useState(null);
    const [manualKey, setManualKey] = useState('');
    const [secret, setSecret] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [backupCodes, setBackupCodes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showManualKey, setShowManualKey] = useState(false);

    useEffect(() => {
        loadSetupInfo();
    }, []);

    const loadSetupInfo = async () => {
        try {
            setLoading(true);
            const data = await getTwoFactorSetup();
            setQrCode(data.qrCode);
            setManualKey(data.manualEntry);
            setSecret(data.secret);
            setStep('qr');
        } catch (error) {
            toast.error('Failed to generate 2FA setup. Please try again.');
            onClose();
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        if (verificationCode.length !== 6 || !/^\d+$/.test(verificationCode)) {
            toast.error('Please enter a valid 6-digit code');
            return;
        }

        try {
            setLoading(true);
            const data = await confirmTwoFactor(verificationCode, secret);
            setBackupCodes(data.backupCodes || []);
            setStep('backup');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid verification code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard');
    };

    const downloadBackupCodes = () => {
        const content = `Two-Factor Authentication Backup Codes\n\n${backupCodes.join('\n')}\n\nStore these codes in a safe place. Each code can be used once if you lose access to your authenticator.`;
        const element = document.createElement('a');
        element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
        element.setAttribute('download', 'backup-codes.txt');
        element.style.display = 'none';
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
        toast.success('Backup codes downloaded');
    };

    const handleComplete = () => {
        toast.success('Two-Factor Authentication enabled successfully!');
        onComplete?.();
        onClose();
    };

    if (loading && step === 'loading') {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4 flex flex-col items-center gap-4">
                    <Loader className="animate-spin text-blue-500" size={32} />
                    <p className="text-gray-700 dark:text-gray-300">Setting up 2FA...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        Enable Two-Factor Authentication
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {step === 'qr' && (
                        <div className="space-y-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex gap-3">
                                <AlertCircle size={20} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-blue-800 dark:text-blue-300">
                                    Scan the QR code with your authenticator app (Google Authenticator, Authy, Microsoft Authenticator)
                                </p>
                            </div>

                            {/* QR Code */}
                            <div className="flex justify-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                {qrCode ? (
                                    <img src={qrCode} alt="2FA QR Code" className="w-48 h-48" />
                                ) : (
                                    <div className="w-48 h-48 flex items-center justify-center text-gray-500">
                                        Loading...
                                    </div>
                                )}
                            </div>

                            {/* Manual Key Option */}
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                                <button
                                    onClick={() => setShowManualKey(!showManualKey)}
                                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                                >
                                    Can't scan? Enter key manually
                                </button>
                                {showManualKey && (
                                    <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-between gap-2">
                                        <code className="text-xs font-mono text-gray-900 dark:text-gray-100 break-all">
                                            {manualKey}
                                        </code>
                                        <button
                                            onClick={() => copyToClipboard(manualKey)}
                                            className="flex-shrink-0 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                        >
                                            <Copy size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Verification Code Input */}
                            <div className="pt-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Enter 6-digit code from your app
                                </label>
                                <input
                                    type="text"
                                    maxLength="6"
                                    value={verificationCode}
                                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                                    placeholder="000000"
                                    className="w-full px-4 py-2 text-center text-2xl tracking-widest border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {step === 'backup' && (
                        <div className="space-y-4">
                            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex gap-3">
                                <AlertCircle size={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-amber-800 dark:text-amber-300">
                                    <p className="font-medium">Save your backup codes</p>
                                    <p className="mt-1">Store these codes in a safe place. Use them if you lose access to your authenticator.</p>
                                </div>
                            </div>

                            {/* Backup Codes */}
                            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 max-h-48 overflow-y-auto">
                                <div className="grid grid-cols-2 gap-3">
                                    {backupCodes.map((code, index) => (
                                        <div
                                            key={index}
                                            className="px-3 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded text-sm font-mono text-gray-900 dark:text-gray-100 text-center"
                                        >
                                            {code}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                                <button
                                    onClick={downloadBackupCodes}
                                    className="flex-1 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                >
                                    <Download size={16} />
                                    Download
                                </button>
                                <button
                                    onClick={() => {
                                        const allCodes = backupCodes.join('\n');
                                        copyToClipboard(allCodes);
                                    }}
                                    className="flex-1 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 border border-blue-300 dark:border-blue-600 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                >
                                    <Copy size={16} />
                                    Copy
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
                    {step === 'qr' && (
                        <>
                            <button
                                onClick={onClose}
                                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleVerifyCode}
                                disabled={loading || verificationCode.length !== 6}
                                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {loading ? 'Verifying...' : 'Verify & Continue'}
                            </button>
                        </>
                    )}
                    {step === 'backup' && (
                        <button
                            onClick={handleComplete}
                            className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                        >
                            Done
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TwoFactorSetup;
