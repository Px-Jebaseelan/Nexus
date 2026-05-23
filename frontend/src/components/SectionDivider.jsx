import React from 'react';

const SectionDivider = () => {
    return (
        <div className="section-divider-container">
            <style>{`
                .section-divider-container {
                    width: 100%;
                    height: 1px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    position: relative;
                    padding: 40px 0;
                    background: transparent;
                }

                .divider-line {
                    width: 100%;
                    max-width: 1200px;
                    height: 1px;
                    background: linear-gradient(90deg, 
                        transparent 0%, 
                        rgba(249, 115, 22, 0.2) 20%, 
                        rgba(249, 115, 22, 0.4) 50%, 
                        rgba(249, 115, 22, 0.2) 80%, 
                        transparent 100%);
                    position: relative;
                }

                .divider-glow {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 400px;
                    height: 120px;
                    background: radial-gradient(circle, rgba(249, 115, 22, 0.08) 0%, transparent 70%);
                    pointer-events: none;
                }

                .divider-dot {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 8px;
                    height: 8px;
                    background: #F97316;
                    border-radius: 50%;
                    opacity: 0.8;
                    box-shadow: 0 0 15px rgba(249, 115, 22, 0.6);
                    animation: dividerPulse 3s infinite ease-in-out;
                }

                @keyframes dividerPulse {
                    0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; box-shadow: 0 0 10px rgba(249, 115, 22, 0.4); }
                    50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.9; box-shadow: 0 0 20px rgba(249, 115, 22, 0.8); }
                }
            `}</style>
            <div className="divider-line">
                <div className="divider-glow" />
                <div className="divider-dot" />
            </div>
        </div>
    );
};

export default SectionDivider;
