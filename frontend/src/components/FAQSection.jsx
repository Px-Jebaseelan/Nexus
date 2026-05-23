import React, { useState, useEffect, useRef } from 'react';
import ContactModal from './ContactModal';

const FAQSection = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [visibleItems, setVisibleItems] = useState({});
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const itemsRef = useRef([]);

  const faqData = [
    {
      q: "Is Nexus free to start?",
      a: "Yes! Nexus offers a free plan with up to 5 members and 3 projects — no credit card required. You can upgrade to Pro or Team at any time as your team scales."
    },
    {
      q: "How does the AI Insights feature work?",
      a: "Nexus AI analyzes your project activity, sprint velocity, and team workload patterns to surface intelligent suggestions — like flagging at-risk tasks, predicting deadline slippage, and recommending optimal task assignments based on past performance."
    },
    {
      q: "Can I migrate from Jira or ClickUp?",
      a: "Absolutely. Nexus provides a one-click migration tool that imports your projects, tasks, assignees, labels, and attachments from Jira, ClickUp, Asana, and Trello. Migration typically completes in under 5 minutes."
    },
    {
      q: "What happens when I exceed my free plan limits?",
      a: "You'll receive a heads-up notification before hitting your limits. Nexus will never delete your data or lock you out — you'll simply be prompted to upgrade. Your work is always safe."
    },
    {
      q: "Is my data secure and GDPR compliant?",
      a: "Yes. Nexus is SOC 2 Type II certified, fully GDPR compliant, and all data is encrypted at rest (AES-256) and in transit (TLS 1.3). We host on ISO 27001 certified infrastructure with 99.9% uptime SLA."
    },
    {
      q: "Do you offer enterprise pricing?",
      a: "Yes, for teams larger than 100 people, we offer custom MSA/SLA contracts, dedicated infrastructure, a named success manager, and volume-based pricing. Contact our sales team to get a tailored proposal."
    }
  ];

  useEffect(() => {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = entry.target.getAttribute('data-index');
          if (index === 'header') {
            setVisibleItems(prev => ({ ...prev, header: true }));
          } else {
            setVisibleItems(prev => ({ ...prev, [index]: true }));
          }
        }
      });
    }, observerOptions);

    if (headerRef.current) observer.observe(headerRef.current);
    itemsRef.current.forEach((item) => {
      if (item) observer.observe(item);
    });

    return () => observer.disconnect();
  }, []);

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="faq-section" ref={sectionRef} id="faq">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

          :root {
            --color-orange: #F97316;
            --color-orange-glow: rgba(249, 115, 22, 0.15);
            --color-orange-dim: rgba(249, 115, 22, 0.06);
            --color-bg: #F5F0EB;
            --color-dark: #1A1A2E;
            --color-card-bg: #FFFFFF;
            --color-card-border: rgba(26, 26, 46, 0.08);
            --color-text-primary: #1A1A2E;
            --color-text-secondary: #374151;
            --color-text-muted: #4B5563;
            --font-heading: 'Outfit', sans-serif;
            --font-body: 'Outfit', sans-serif;
          }

          .faq-section {
            background-color: var(--color-bg);
            padding: 120px 24px;
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            box-sizing: border-box;
          }

          html.dark .faq-section {
            background-color: var(--color-bg, #0b090f);
          }

          .faq-container {
            width: 100%;
            max-width: 760px;
          }

          .faq-header {
            text-align: center;
            margin-bottom: 64px;
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.6s ease, transform 0.6s ease;
          }

          .faq-header.animate-visible {
            opacity: 1;
            transform: translateY(0);
          }

          .faq-pill {
            display: inline-block;
            background: var(--color-orange);
            color: #FFFFFF;
            font-family: var(--font-body);
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.12em;
            padding: 5px 14px;
            border-radius: 100px;
            margin-bottom: 20px;
          }

          .faq-header h2 {
            font-family: var(--font-heading);
            font-size: 48px;
            color: #1A1A2E;
            font-weight: 800;
            margin: 0 0 16px 0;
            line-height: 1.1;
            letter-spacing: -0.03em;
          }

          html.dark .faq-header h2 {
            color: #ededed;
          }

          .faq-subtext {
            font-family: var(--font-body);
            font-size: 16px;
            color: var(--color-text-secondary);
            margin: 0;
          }

          html.dark .faq-subtext {
            color: rgba(255, 255, 255, 0.6);
          }

          .faq-subtext span {
            color: var(--color-orange);
            text-decoration: underline;
            text-underline-offset: 3px;
            cursor: pointer;
            font-weight: 500;
          }

          html.dark .faq-subtext span {
            color: #f27233;
          }

          .faq-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .faq-item {
            background: var(--color-card-bg);
            border: 1px solid var(--color-card-border);
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
            transition: box-shadow 0.3s ease, border-color 0.3s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1);
            opacity: 0;
            transform: translateY(20px);
          }

          html.dark .faq-item {
            background: var(--color-surface, #1e1b24);
            border-color: rgba(255, 255, 255, 0.1);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          }

          .faq-item.animate-visible {
            opacity: 1;
            transform: translateY(0);
          }

          .faq-item.active {
            border-color: rgba(249, 115, 22, 0.3);
            box-shadow: 0 4px 24px rgba(249, 115, 22, 0.1);
          }

          html.dark .faq-item.active {
            border-color: rgba(242, 114, 51, 0.4);
            box-shadow: 0 4px 24px rgba(242, 114, 51, 0.2);
          }

          .faq-trigger {
            width: 100%;
            padding: 22px 24px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            background: transparent;
            border: none;
            outline: none;
            text-align: left;
            position: relative;
            transition: background 0.2s ease;
          }

          .faq-trigger:hover {
            background: rgba(249, 115, 22, 0.03);
          }

          html.dark .faq-trigger:hover {
            background: rgba(242, 114, 51, 0.15);
          }

          .faq-item.active .faq-trigger {
            box-shadow: inset 3px 0 0 0 var(--color-orange);
            padding-left: 27px; /* Compensate for 3px border */
          }

          .faq-q-text {
            font-family: var(--font-body);
            font-size: 16px;
            font-weight: 600;
            color: var(--color-dark);
            display: flex;
            align-items: center;
          }

          html.dark .faq-q-text {
            color: #ededed;
          }

          .faq-number {
            font-family: var(--font-body);
            font-size: 11px;
            font-weight: 700;
            color: #D1D5DB;
            letter-spacing: 0.05em;
            margin-right: 16px;
            flex-shrink: 0;
          }

          html.dark .faq-number {
            color: rgba(255, 255, 255, 0.5);
          }

          .faq-chevron-wrapper {
            width: 32px;
            height: 32px;
            border-radius: 8px;
            background: transparent;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: background 0.2s ease;
            flex-shrink: 0;
          }

          .faq-item.active .faq-chevron-wrapper {
            background: rgba(249, 115, 22, 0.08);
          }

          html.dark .faq-item.active .faq-chevron-wrapper {
            background: rgba(242, 114, 51, 0.15);
          }

          .faq-chevron {
            width: 20px;
            height: 20px;
            color: #9CA3AF;
            transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.2s ease;
          }

          html.dark .faq-chevron {
            color: rgba(255, 255, 255, 0.5);
          }

          .faq-item.active .faq-chevron {
            transform: rotate(180deg);
            color: var(--color-orange);
          }

          .faq-answer-panel {
            max-height: 0;
            overflow: hidden;
            transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
            opacity: 0;
            visibility: hidden;
          }

          .faq-item.active .faq-answer-panel {
            opacity: 1;
            visibility: visible;
          }

          .faq-answer-content {
            padding: 0 24px 22px 24px;
          }

          .faq-answer-content p {
            font-family: var(--font-body);
            font-size: 15px;
            line-height: 1.7;
            color: var(--color-text-secondary);
            margin: 0;
          }

          html.dark .faq-answer-content p {
            color: rgba(255, 255, 255, 0.7);
          }

          @media (max-width: 768px) {
            .faq-section {
              padding: 80px 20px;
            }
            .faq-header h2 {
              font-size: 32px;
            }
            .faq-q-text {
              font-size: 15px;
            }
          }
        `}
      </style>

      <div className="faq-container">
        <div 
          className={`faq-header ${visibleItems.header ? 'animate-visible' : ''}`} 
          ref={headerRef}
          data-index="header"
        >
          <div className="faq-pill">FAQ</div>
          <h2>Everything you need to know</h2>
          <p className="faq-subtext">
            Can't find what you're looking for? <span onClick={() => setIsContactModalOpen(true)}>Reach out to our team.</span>
          </p>
        </div>

        <div className="faq-list">
          {faqData.map((item, index) => (
            <div 
              key={index} 
              className={`faq-item ${activeIndex === index ? 'active' : ''} ${visibleItems[index] ? 'animate-visible' : ''}`}
              ref={(el) => (itemsRef.current[index] = el)}
              data-index={index}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <button 
                className="faq-trigger" 
                onClick={() => toggleAccordion(index)}
                aria-expanded={activeIndex === index}
              >
                <div className="faq-q-text">
                  <span className="faq-number">{(index + 1).toString().padStart(2, '0')}</span>
                  {item.q}
                </div>
                <div className="faq-chevron-wrapper">
                  <svg className="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </button>
              <div 
                className="faq-answer-panel"
                style={{ maxHeight: activeIndex === index ? '500px' : '0' }}
              >
                <div className="faq-answer-content">
                  <p>{item.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ContactModal 
        isOpen={isContactModalOpen} 
        onClose={() => setIsContactModalOpen(false)} 
      />
    </section>
  );
};

export default FAQSection;
