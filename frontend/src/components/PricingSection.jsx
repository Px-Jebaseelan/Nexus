import React, { useState, useEffect, useRef } from 'react';

const PricingSection = () => {
  const [isAnnual, setIsAnnual] = useState(false);
  const [sliderStyle, setSliderStyle] = useState({ left: '4px', width: '0px' });
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);
  const monthlyRef = useRef(null);
  const annualRef = useRef(null);

  useEffect(() => {
    const activeBtn = isAnnual ? annualRef.current : monthlyRef.current;
    if (activeBtn) {
      setSliderStyle({
        left: `${activeBtn.offsetLeft}px`,
        width: `${activeBtn.offsetWidth}px`
      });
    }
  }, [isAnnual]);

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-visible');
        }
      });
    }, observerOptions);

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    cardsRef.current.forEach((card) => {
      if (card) observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  const plans = [
    {
      name: 'Free',
      monthlyPrice: 0,
      annualPrice: 0,
      cta: 'Get Started',
      subCta: 'Cancel anytime',
      features: ['5 members', '3 projects', 'Base Kanban board', '1GB storage', 'Community support'],
      variant: 'free'
    },
    {
      name: 'Pro',
      monthlyPrice: 12,
      annualPrice: 9,
      cta: 'Start Free Trial',
      subCta: 'No credit card required',
      features: ['Unlimited members', 'Unlimited projects', 'AI Insights & Automation', 'Priority support', 'Advanced analytics', '50GB storage'],
      variant: 'pro',
      popular: true
    },
    {
      name: 'Team',
      monthlyPrice: 28,
      annualPrice: 22,
      cta: 'Contact Sales',
      subCta: 'Custom contracts',
      features: ['Everything in Pro', 'Custom roles & permissions', 'SSO & Security (SAML)', 'Dedicated success manager', 'SLA guarantee', 'Unlimited storage'],
      variant: 'team'
    }
  ];

  return (
    <section className="pricing-section" ref={sectionRef} id="pricing">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

          .pricing-section {
            --color-orange: #F97316;
            --color-orange-glow: rgba(249, 115, 22, 0.15);
            --color-orange-dim: rgba(249, 115, 22, 0.08);
            --color-dark: var(--color-text-primary);
            --color-card-bg: var(--color-surface);
            --color-card-border: var(--color-border);
            --font-display: 'Outfit', sans-serif;
            --font-body: 'Outfit', sans-serif;

            padding: 120px 24px;
            background-color: var(--color-bg);
            font-family: var(--font-body);
            color: var(--color-text-primary);
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          .background-glow {
            position: absolute;
            width: 600px;
            height: 600px;
            background: radial-gradient(circle, rgba(249,115,22,0.07) 0%, transparent 70%);
            top: 50%;
            left: 50%;
            transform: translate(-50%, -40%);
            z-index: 0;
            pointer-events: none;
          }

          .header {
            text-align: center;
            max-width: 640px;
            margin-bottom: 64px;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.8s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .pricing-label {
            display: inline-block;
            background: var(--color-orange);
            color: white;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.15em;
            padding: 6px 16px;
            border-radius: 100px;
            text-transform: uppercase;
            margin-bottom: 24px;
          }

          .header h2 {
            font-family: var(--font-display);
            font-size: clamp(40px, 5vw, 52px);
            font-weight: 800;
            line-height: 1.1;
            margin-bottom: 16px;
            color: var(--color-dark);
            letter-spacing: -0.03em;
          }

          .header p {
            font-size: 18px;
            color: var(--color-text-secondary);
            font-weight: 400;
          }

          .billing-toggle-container {
            display: flex;
            align-items: center;
            gap: 16px;
            margin-bottom: 80px;
            z-index: 1;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.1s;
          }

          .toggle-wrapper {
            background: #E8E3DD;
            padding: 4px;
            border-radius: 100px;
            display: flex;
            position: relative;
            cursor: pointer;
            width: fit-content;
          }

          html.dark .toggle-wrapper {
            background: rgba(255, 255, 255, 0.1);
          }

          .toggle-btn {
            padding: 10px 24px;
            font-size: 14px;
            font-weight: 600;
            border-radius: 100px;
            transition: all 0.3s ease;
            position: relative;
            z-index: 1;
            color: var(--color-text-secondary);
            border: none;
            background: transparent;
            cursor: pointer;
            white-space: nowrap;
          }

          .toggle-btn.active {
            color: var(--color-dark);
          }

          html.dark .toggle-btn {
            color: rgba(255, 255, 255, 0.6);
          }

          html.dark .toggle-btn.active {
            color: #ededed;
          }

          .toggle-slider {
            position: absolute;
            background: white;
            height: calc(100% - 8px);
            top: 4px;
            border-radius: 100px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.12);
            transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            z-index: 0;
          }

          html.dark .toggle-slider {
            background: rgba(255, 255, 255, 0.15);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          }

          .cards-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 32px;
            width: 100%;
            max-width: 1200px;
            align-items: stretch;
            z-index: 1;
          }

          .card {
            background: var(--color-card-bg);
            border: 1px solid var(--color-card-border);
            border-radius: 20px;
            padding: 36px 32px;
            display: flex;
            flex-direction: column;
            transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
            opacity: 0;
            transform: translateY(32px);
            position: relative;
            margin-top: 32px;
          }

          .card:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 60px rgba(0,0,0,0.08);
          }

          .card.pro {
            border: 2px solid var(--color-orange);
            box-shadow: 0 8px 40px rgba(249, 115, 22, 0.12);
            padding-top: 52px;
            margin-top: 0;
          }

          .card.pro:hover {
            box-shadow: 0 20px 60px rgba(249, 115, 22, 0.18);
            transform: scale(1.02);
          }

          .popular-badge {
            position: absolute;
            top: -16px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #F97316, #EA580C);
            color: white;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            padding: 6px 20px;
            border-radius: 100px;
            box-shadow: 0 4px 16px rgba(249, 115, 22, 0.4);
            white-space: nowrap;
            animation: badgePulse 2.5s infinite;
          }

          @keyframes badgePulse {
            0% { transform: translateX(-50%) scale(1); }
            50% { transform: translateX(-50%) scale(1.03); }
            100% { transform: translateX(-50%) scale(1); }
          }

          .plan-name {
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.1em;
            color: var(--color-text-secondary);
            text-transform: uppercase;
            margin-bottom: 24px;
          }

          .price-block {
            margin-bottom: 24px;
            min-height: 90px;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
          }

          .old-price {
            font-size: 16px;
            color: var(--color-text-muted);
            text-decoration: line-through;
            margin-bottom: -8px;
            height: 24px;
            transition: all 0.4s ease;
            opacity: 0;
            transform: translateY(10px);
          }

          .old-price.visible {
            opacity: 1;
            transform: translateY(0);
          }

          .current-price-row {
            display: flex;
            align-items: baseline;
          }

          .price-value {
            font-family: var(--font-display);
            font-size: 64px;
            line-height: 1;
            color: var(--color-dark);
            font-weight: 800;
            letter-spacing: -0.03em;
            transition: all 0.3s ease;
          }

          .price-suffix {
            font-size: 18px;
            color: var(--color-text-muted);
            margin-left: 4px;
          }

          .divider {
            height: 1px;
            background: rgba(26, 26, 46, 0.06);
            margin: 24px 0;
            width: 100%;
          }

          .features-list {
            list-style: none;
            padding: 0;
            margin: 0 0 36px 0;
            flex-grow: 1;
          }

          .feature-item {
            display: flex;
            align-items: flex-start;
            gap: 12px;
            margin-bottom: 16px;
            font-size: 15px;
            color: var(--color-text-secondary);
            line-height: 1.4;
          }

          .check-icon {
            flex-shrink: 0;
            margin-top: 2px;
          }

          .check-icon.orange { fill: var(--color-orange); }
          .check-icon.green { fill: #10B981; }

          .cta-btn {
            width: 100%;
            height: 48px;
            border-radius: 10px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.25s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            border: none;
            margin-bottom: 12px;
          }

          .cta-btn.free {
            background: transparent;
            border: 1.5px solid var(--color-border);
            color: var(--color-text-primary);
          }
          .cta-btn.free:hover {
            background: var(--color-dark);
            color: var(--color-bg);
          }

          .cta-btn.pro {
            background: linear-gradient(135deg, var(--color-orange), #EA580C);
            color: #FFFFFF;
            box-shadow: 0 4px 20px rgba(249, 115, 22, 0.35);
          }
          .cta-btn.pro:hover {
            box-shadow: 0 6px 28px rgba(249, 115, 22, 0.5);
            transform: scale(1.02);
          }

          .cta-btn.team {
            background: transparent;
            border: 1.5px solid var(--color-border);
            color: var(--color-text-primary);
          }
          .cta-btn.team:hover {
            border-color: var(--color-orange);
            color: var(--color-orange);
          }

          .sub-cta {
            font-size: 13px;
            color: var(--color-text-muted);
            text-align: center;
          }

          /* Animation States */
          .animate-visible .header,
          .animate-visible .billing-toggle-container {
            opacity: 1;
            transform: translateY(0);
          }

          .card.animate-visible {
            opacity: 1;
            transform: translateY(0);
          }

          .card.pro.animate-visible {
            transform: translateY(0);
          }

          @media (max-width: 1024px) {
            .cards-grid {
              grid-template-columns: repeat(2, 1fr);
            }
            .card.pro {
              order: -1;
              grid-column: span 2;
              margin-top: 0;
            }
          }

          @media (max-width: 768px) {
            .pricing-section {
              padding: 80px 20px;
            }
            .header h2 {
              font-size: 36px;
            }
            .cards-grid {
              grid-template-columns: 1fr;
              gap: 40px;
            }
            .card.pro {
              grid-column: span 1;
              padding-top: 48px;
            }
            .card.pro.animate-visible {
              transform: translateY(0);
            }
            .card.pro:hover {
              transform: translateY(-8px);
            }
          }
        `}
      </style>

      <div className="background-glow" />

      <div className="header">
        <span className="pricing-label">Pricing</span>
        <h2>Scale with your ambition</h2>
        <p>No hidden fees. No lock-in. Cancel anytime.</p>
      </div>

      <div className="billing-toggle-container">
        <div 
          className="toggle-wrapper" 
          onClick={() => setIsAnnual(!isAnnual)}
        >
          <div 
            className="toggle-slider" 
            style={sliderStyle} 
          />
          <button 
            ref={monthlyRef}
            className={`toggle-btn ${!isAnnual ? 'active' : ''}`}
          >
            Monthly
          </button>
          <button 
            ref={annualRef}
            className={`toggle-btn ${isAnnual ? 'active' : ''}`}
          >
            Annually — Save 20%
          </button>
        </div>
      </div>

      <div className="cards-grid">
        {plans.map((plan, index) => (
          <div 
            key={plan.name}
            className={`card ${plan.variant}`}
            ref={(el) => (cardsRef.current[index] = el)}
            style={{ transitionDelay: `${index * 100}ms` }}
          >
            {plan.popular && <div className="popular-badge">Most Popular</div>}
            
            <div className="plan-name">{plan.name}</div>
            
            <div className="price-block">
              <div className={`old-price ${isAnnual && plan.monthlyPrice > 0 ? 'visible' : ''}`}>
                ${plan.monthlyPrice}
              </div>
              <div className="current-price-row">
                <span className="price-value">
                  ${isAnnual ? plan.annualPrice : plan.monthlyPrice}
                </span>
                <span className="price-suffix">/mo</span>
              </div>
            </div>

            <div className="divider" />

            <ul className="features-list">
              {plan.features.map((feature, fIndex) => (
                <li key={fIndex} className="feature-item">
                  <svg className={`check-icon ${plan.variant === 'pro' ? 'orange' : 'green'}`} width="16" height="16" viewBox="0 0 24 24">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button className={`cta-btn ${plan.variant}`}>
              {plan.cta}
            </button>
            <div className="sub-cta">{plan.subCta}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PricingSection;
