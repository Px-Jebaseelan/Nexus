import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Check, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import { createRazorpayOrder, verifyRazorpayPayment } from '../api/payment';
import { fetchMe } from '../features/authSlice';
import './Billing.css';

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const Billing = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const [isYearly, setIsYearly] = useState(true);
    const [loadingPlan, setLoadingPlan] = useState(null); // stores planId

    const plans = [
        {
            name: 'Free',
            monthlyPrice: 0,
            annualPrice: 0,
            features: ['5 members', '3 projects', 'Base Kanban board', '1GB storage', 'Community support'],
            variant: 'free',
            planId: 'free'
        },
        {
            name: 'Pro',
            monthlyPrice: 12,
            annualPrice: 9,
            features: ['Unlimited members', 'Unlimited projects', 'AI Insights & Automation', 'Priority support', 'Advanced analytics', '50GB storage'],
            variant: 'pro',
            popular: true,
            planId: 'pro'
        },
        {
            name: 'Team',
            monthlyPrice: 28,
            annualPrice: 22,
            features: ['Everything in Pro', 'Custom roles & permissions', 'SSO & Security (SAML)', 'Dedicated success manager', 'SLA guarantee', 'Unlimited storage'],
            variant: 'team',
            planId: 'team'
        }
    ];

    const currentPlanId = user?.plan || 'free';

    const handleUpgrade = async (planId) => {
        if (planId === 'free') return; // Cannot "upgrade" to free usually for this mock
        setLoadingPlan(planId);

        try {
            const res = await loadRazorpayScript();
            if (!res) {
                toast.error("Failed to load Razorpay SDK. Are you online?");
                setLoadingPlan(null);
                return;
            }

            // 1. Initialize Order remotely
            const { data: orderData } = await createRazorpayOrder({ planId, isAnnual: isYearly });
            if (!orderData.success) {
                toast.error("Failed to sequence transaction payload.");
                setLoadingPlan(null);
                return;
            }

            // 2. Open Native Window
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_stub',
                amount: orderData.order.amount,
                currency: orderData.order.currency,
                name: "Nexus Workspace",
                description: `Upgrade to Nexus ${planId.toUpperCase()}`,
                order_id: orderData.order.id,
                handler: async function (response) {
                    try {
                        const verifyPayload = {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId: planId
                        };
                        const { data: verifyData } = await verifyRazorpayPayment(verifyPayload);

                        if (verifyData.success) {
                            toast.success(`Success! Welcome to Nexus ${planId.toUpperCase()}`);
                            dispatch(fetchMe()); // Re-sync the plan variable
                        } else {
                            toast.error("Cryptographic signature manipulation detected.");
                        }
                    } catch (err) {
                        toast.error(err.response?.data?.message || "Verification crashed.");
                    }
                },
                prefill: {
                    name: user?.name,
                    email: user?.email,
                },
                theme: {
                    color: "#F97316"
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.on('payment.failed', function (response) {
                toast.error(response.error.description || "Transaction crashed globally.");
            });
            paymentObject.open();

        } catch (error) {
            toast.error(error.response?.data?.message || "Transaction initialization failed.");
        } finally {
            setLoadingPlan(null);
        }
    };

    return (
        <div className="billing-page">
            <header className="billing-hero">
                <h1 className="billing-title">Plans & Billing</h1>
                <p className="billing-subtitle" style={{ marginBottom: '24px' }}>
                    Manage your workspace subscription natively. No hidden fees. Cancel anytime.
                </p>
                <div style={{ display: 'inline-flex', background: 'var(--color-surface-2)', padding: '4px', borderRadius: '100px', cursor: 'pointer' }}>
                    <button 
                        onClick={() => setIsYearly(false)}
                        style={{ padding: '8px 20px', borderRadius: '100px', background: !isYearly ? 'var(--color-surface)' : 'transparent', border: 'none', fontWeight: 600, color: !isYearly ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}
                    >Monthly</button>
                    <button 
                        onClick={() => setIsYearly(true)}
                        style={{ padding: '8px 20px', borderRadius: '100px', background: isYearly ? 'var(--color-surface)' : 'transparent', border: 'none', fontWeight: 600, color: isYearly ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}
                    >Annually (-20%)</button>
                </div>
            </header>

            <div className="cards-grid" style={{ marginBottom: '60px' }}>
                {plans.map((plan) => (
                    <div key={plan.name} className={`billing-card ${plan.popular ? 'pro-tier' : ''}`}>
                        {plan.popular && <div className="pro-badge">MOST POPULAR</div>}
                        <div className="tier-header">
                            <div className="tier-name">{plan.name}</div>
                            <div className="tier-price">${isYearly ? plan.annualPrice : plan.monthlyPrice}<span>/mo</span></div>
                        </div>
                        <ul className="tier-features">
                            {plan.features.map((feat, i) => (
                                <li key={i} className="feature-item">
                                    <Check size={16} className="feature-icon" style={{ color: plan.popular ? 'var(--color-primary)' : 'inherit' }} /> {feat}
                                </li>
                            ))}
                        </ul>
                        <br />
                        <Button 
                            variant={plan.popular ? 'primary' : 'outline'} 
                            fullWidth 
                            onClick={() => handleUpgrade(plan.planId)}
                            isLoading={loadingPlan === plan.planId}
                            disabled={currentPlanId === plan.planId || currentPlanId === 'team' && plan.planId === 'pro'}
                        >
                            {currentPlanId === plan.planId ? 'Active Plan' : (plan.planId === 'free' ? 'Downgrade' : 'Upgrade Securely')}
                        </Button>
                    </div>
                ))}
            </div>

            <div className="payment-section">
                <header className="payment-header">
                    <h3 className="payment-title"><Shield size={20} color="var(--color-text-muted)" /> Payment Center</h3>
                    <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Transactions are protected via TLS 1.3 cryptography</span>
                </header>
            </div>
        </div>
    );
};

export default Billing;
