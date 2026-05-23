import React, { useEffect, useRef } from 'react';

const FinalCTA = () => {
  const sectionRef = useRef(null);
  const elementsRef = useRef([]);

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

    elementsRef.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="final-cta" ref={sectionRef} id="get-started">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

          :root {
            --color-orange: #F97316;
            --color-dark: #1A1A2E;
            --font-heading: 'Outfit', sans-serif;
            --font-body: 'Outfit', sans-serif;
          }

          .final-cta {
            background-color: var(--color-dark);
            padding: 50px 24px;
            position: relative;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            width: 100%;
            box-sizing: border-box;
            min-height: auto;
          }

          /* Decorative Elements */
          .cta-glow-tr {
            position: absolute;
            top: -100px;
            right: -100px;
            width: 500px;
            height: 500px;
            background: radial-gradient(circle, rgba(249,115,22,0.12) 0%, transparent 65%);
            pointer-events: none;
            z-index: 0;
          }

          .cta-glow-bl {
            position: absolute;
            bottom: -60px;
            left: -60px;
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, rgba(249,115,22,0.07) 0%, transparent 70%);
            pointer-events: none;
            z-index: 0;
          }

          .cta-grid-overlay {
            position: absolute;
            inset: 0;
            background-image: 
              linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
            background-size: 40px 40px;
            pointer-events: none;
            z-index: 0;
          }

          .cta-top-accent {
            position: absolute;
            top: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 120px;
            height: 2px;
            background: linear-gradient(90deg, transparent, var(--color-orange), transparent);
            z-index: 0;
          }

          /* Content */
          .cta-content {
            position: relative;
            z-index: 1;
            max-width: 1200px;
            width: 100%;
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
            gap: 40px;
            box-sizing: border-box;
            padding: 0 20px;
            flex-wrap: wrap;
          }

          .cta-content > div:nth-child(1) {
            flex: 1;
            min-width: 300px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
            order: 1;
          }

          .cta-content > div:nth-child(2) {
            flex-shrink: 0;
            order: 2;
          }

          .cta-content > div:nth-child(3) {
            order: 3;
            width: 100%;
            text-align: center;
          }

          .cta-eyebrow {
            font-family: var(--font-body);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.15em;
            text-transform: uppercase;
            color: var(--color-orange);
            margin-bottom: 20px;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          }

          .cta-content h2 {
            font-family: var(--font-heading);
            font-size: 48px;
            color: #FFFFFF;
            font-weight: 800;
            line-height: 1.2;
            margin: 0 0 0 0;
            max-width: 100%;
            width: 100%;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.65s cubic-bezier(0.22, 1, 0.36, 1);
            letter-spacing: -0.03em;
          }

          .cta-subtext {
            font-family: var(--font-body);
            font-size: 15px;
            color: rgba(255,255,255,0.55);
            margin-bottom: 0px;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.65s cubic-bezier(0.22, 1, 0.36, 1);
            width: 100%;
            display: none;
          }

          .cta-actions {
            display: flex;
            gap: 12px;
            justify-content: flex-end;
            align-items: center;
            flex-wrap: nowrap;
            opacity: 0;
            transform: translateY(20px) scale(0.95);
            transition: all 0.65s cubic-bezier(0.22, 1, 0.36, 1);
            width: auto;
          }

          /* Animation States */
          .animate-visible {
            opacity: 1 !important;
            transform: translateY(0) scale(1) !important;
          }

          /* Buttons */
          .btn-primary {
            background: linear-gradient(135deg, #F97316 0%, #EA580C 100%);
            color: white;
            font-family: var(--font-body);
            font-size: 15px;
            font-weight: 700;
            padding: 16px 36px;
            border-radius: 12px;
            border: none;
            cursor: pointer;
            box-shadow: 0 4px 24px rgba(249, 115, 22, 0.4);
            transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
            position: relative;
            animation: heartbeat 2.5s infinite;
          }

          @keyframes heartbeat {
            0% { box-shadow: 0 4px 24px rgba(249, 115, 22, 0.4), 0 0 0 0 rgba(249, 115, 22, 0.4); }
            70% { box-shadow: 0 4px 24px rgba(249, 115, 22, 0.4), 0 0 0 14px transparent; }
            100% { box-shadow: 0 4px 24px rgba(249, 115, 22, 0.4), 0 0 0 0 transparent; }
          }

          .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 40px rgba(249, 115, 22, 0.55);
          }

          .btn-primary:active {
            transform: scale(0.98);
          }

          .btn-secondary {
            background: transparent;
            border: 1.5px solid rgba(255,255,255,0.25);
            color: rgba(255,255,255,0.9);
            font-family: var(--font-body);
            font-size: 15px;
            font-weight: 600;
            padding: 16px 32px;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.25s ease;
          }

          .btn-secondary:hover {
            border-color: rgba(255,255,255,0.5);
            color: white;
            background: rgba(255,255,255,0.05);
          }

          /* Trust Badges */\n          .cta-trust-row {\n            margin-top: 32px;\n            display: flex;\n            gap: 32px;\n            justify-content: center;\n            flex-wrap: wrap;\n            opacity: 0;\n            transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1);\n            width: 100%;\n            position: relative;\n            z-index: 1;\n          }

          .trust-item {
            display: flex;
            align-items: center;
            gap: 8px;
            position: relative;
          }

          .trust-item:not(:first-child)::before {
            content: '';
            position: absolute;
            left: -16px;
            height: 14px;
            width: 1px;
            background: rgba(255,255,255,0.15);
          }

          .trust-icon {
            font-size: 16px;
          }

          .trust-text {
            font-family: var(--font-body);
            font-size: 13px;
            color: rgba(255,255,255,0.75);
            font-weight: 500;
          }

          @media (max-width: 768px) {
            .final-cta {
              padding: 40px 20px;
            }
            .cta-content {
              flex-direction: column;
              align-items: center;
              text-align: center;
              gap: 20px;
            }
            .cta-content > div:first-child {
              align-items: center;
              text-align: center;
            }
            .cta-content h2 {
              font-size: 32px;
            }
            .cta-actions {
              justify-content: center;
              flex-wrap: wrap;
            }
            .trust-item:not(:first-child)::before {
              display: none;
            }
            .cta-trust-row {
              gap: 16px;
              flex-direction: column;
              align-items: center;
            }
          }
        `}
      </style>

      <div className="cta-glow-tr" />
      <div className="cta-glow-bl" />
      <div className="cta-grid-overlay" />
      <div className="cta-top-accent" />

      <div className="cta-content">
        <div>
          <div className="cta-eyebrow" ref={(el) => (elementsRef.current[0] = el)}>
            JOIN 12,000+ TEAMS ALREADY ON NEXUS
          </div>
          <h2 ref={(el) => (elementsRef.current[1] = el)}>
            Ready to optimize your workflow?
          </h2>
          <p className="cta-subtext" ref={(el) => (elementsRef.current[2] = el)}>
            Start free. No credit card. Upgrade when you're ready.
          </p>
        </div>

        <div className="cta-actions" ref={(el) => (elementsRef.current[3] = el)}>
          <button className="btn-primary">Get Started Free</button>
        </div>

        <div className="cta-trust-row" ref={(el) => (elementsRef.current[4] = el)}>
          <div className="trust-item">
            <span className="trust-icon">🔒</span>
            <span className="trust-text">SOC 2 Certified</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">⭐</span>
            <span className="trust-text">4.9/5 on G2</span>
          </div>
          <div className="trust-item">
            <span className="trust-icon">🚀</span>
            <span className="trust-text">Setup in 2 minutes</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
