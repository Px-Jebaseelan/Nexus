import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
    Star, 
    CheckCircle, 
    Trophy, 
    MessageSquare, 
    Zap, 
    Rocket,
    Brain,
    ShieldCheck
} from 'lucide-react';

const testimonialsData = [
    {
        id: 1,
        name: "Sarah Chen",
        role: "Head of Product",
        company: "FlowState",
        quote: "Nexus transformed how our team manages complex lifecycles.",
        featured: true,
        initials: "SC",
        color: "#F97316", // Orange
        sentiment: "Highly Positive"
    },
    {
        id: 2,
        name: "Marcus Wright",
        role: "Engineering Director",
        company: "NexaLabs",
        quote: "The cleanest UI we've ever used. Developers love it.",
        initials: "MW",
        color: "#0D9488", // Teal
    },
    {
        id: 3,
        name: "Elena Rodriguez",
        role: "CEO",
        company: "ApexDesign",
        quote: "The AI growth insights are a game changer.",
        initials: "ER",
        color: "#8B5CF6", // Purple
    },
    {
        id: 4,
        name: "David Park",
        role: "Tech Lead",
        company: "Quantum",
        quote: "Finally a tool that doesn't feel like a legacy spreadsheet from the 90s.",
        initials: "DP",
        color: "#334155", // Slate Blue
    },
    {
        id: 5,
        name: "James Wilson",
        role: "Head of Infrastructure",
        company: "Nexa",
        quote: "Our deployment speed tripled after moving to Nexus. It's actually magical.",
        initials: "JW",
        color: "#0369A1", // Cyan 700
    },
];

const ReviewCounter = ({ targetCount, duration = 1500 }) => {
    const [count, setCount] = useState(0);
    const countRef = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                let startTimestamp = null;
                const step = (timestamp) => {
                    if (!startTimestamp) startTimestamp = timestamp;
                    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
                    setCount(Math.floor(progress * targetCount));
                    if (progress < 1) {
                        window.requestAnimationFrame(step);
                    }
                };
                window.requestAnimationFrame(step);
                observer.unobserve(entry.target);
            }
        }, { threshold: 0.1 });

        if (countRef.current) observer.observe(countRef.current);
        return () => observer.disconnect();
    }, [targetCount, duration]);

    return <span ref={countRef}>{count}+</span>;
};

const TestimonialCard = ({ data, featured = false, index }) => {
    const cardRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setIsVisible(true);
                observer.unobserve(entry.target);
            }
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        if (cardRef.current) observer.observe(cardRef.current);
        return () => observer.disconnect();
    }, []);

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const { left, top, width, height } = cardRef.current.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        cardRef.current.style.setProperty('--x', `${x}%`);
        cardRef.current.style.setProperty('--y', `${y}%`);
    };

    return (
        <div 
            ref={cardRef}
            className={`testimonials__card ${featured ? 'testimonials__card--featured' : ''} ${isVisible ? 'is-visible' : ''}`}
            style={{ transitionDelay: `${index * 100}ms` }}
            onMouseMove={handleMouseMove}
        >
            <div className="testimonials__card-stars">
                {[...Array(5)].map((_, i) => (
                    <Star 
                        key={i} 
                        className="star-svg" 
                        size={14}
                        fill="#F97316"
                        color="#F97316"
                        style={{ transitionDelay: `${(index * 100) + 200 + (i * 50)}ms` }}
                    />
                ))}
            </div>

            {featured && data.sentiment && (
                <div className="testimonials__ai-badge">
                    <Brain size={12} strokeWidth={2.5} />
                    <span>AI Sentiment: {data.sentiment}</span>
                </div>
            )}

            <p className="testimonials__quote">"{data.quote}"</p>

            <div className="testimonials__author">
                <div className="testimonials__avatar" style={{ backgroundColor: data.color }}>
                    {data.initials}
                </div>
                <div className="testimonials__meta">
                    <span className="testimonials__name">{data.name}</span>
                    <span className="testimonials__role">{data.role} @ {data.company}</span>
                    <div className="testimonials__verified">
                        <ShieldCheck size={12} color="#0D9488" />
                        <span>Verified on LinkedIn</span>
                    </div>
                </div>
            </div>
            
            {featured && <div className="testimonials__shimmer" />}
        </div>
    );
};

const TestimonialsSection = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useSelector(state => state.auth);

    const handleCTAClick = () => {
        if (isAuthenticated) {
            navigate('/dashboard');
        } else {
            navigate('/signup');
        }
    };

    return (
        <section id="testimonials" className="testimonials">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Outfit:wght@400;600;700&display=swap');

                .testimonials {
                    background-color: var(--color-surface-2);
                    padding: 120px 24px;
                    width: 100%;
                    overflow: hidden;
                    box-sizing: border-box;
                    color: var(--color-text-primary);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                .testimonials__header {
                    text-align: center;
                    margin-bottom: 64px;
                }

                .testimonials__pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: var(--color-surface);
                    padding: 6px 16px;
                    border-radius: 100px;
                    font-family: 'Outfit', sans-serif;
                    font-size: 13px;
                    font-weight: 700;
                    color: var(--color-text-secondary);
                    box-shadow: var(--shadow-sm);
                    margin-bottom: 24px;
                }

                .pulsing-dot {
                    width: 8px;
                    height: 8px;
                    background: #22C55E;
                    border-radius: 50%;
                    position: relative;
                }

                .pulsing-dot::after {
                    content: '';
                    position: absolute;
                    inset: -4px;
                    background: #22C55E;
                    border-radius: 50%;
                    opacity: 0.4;
                    animation: pulseLive 1.5s infinite;
                }

                @keyframes pulseLive {
                    0% { transform: scale(1); opacity: 0.4; }
                    100% { transform: scale(2.5); opacity: 0; }
                }

                .testimonials__header {
                    text-align: center;
                    margin-bottom: 64px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }

                .testimonials__pill {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: var(--color-surface);
                    padding: 6px 16px;
                    border-radius: 100px;
                    font-family: 'Outfit', sans-serif;
                    font-size: 13px;
                    font-weight: 700;
                    margin-bottom: 24px;
                    color: var(--color-text-secondary);
                    box-shadow: var(--shadow-sm);
                }

                .pulsing-dot {
                    width: 8px;
                    height: 8px;
                    background: #22C55E;
                    border-radius: 50%;
                    position: relative;
                }

                .pulsing-dot::after {
                    content: '';
                    position: absolute;
                    inset: -4px;
                    background: #22C55E;
                    border-radius: 50%;
                    opacity: 0.4;
                    animation: pulseLive 1.5s infinite;
                }

                @keyframes pulseLive {
                    0% { transform: scale(1); opacity: 0.4; }
                    100% { transform: scale(3); opacity: 0; }
                }

                .testimonials__heading {
                    font-family: 'Outfit', sans-serif;
                    font-size: clamp(32px, 8vw, 48px);
                    font-weight: 800;
                    margin: 0 0 12px 0;
                    letter-spacing: -0.03em;
                    text-align: center;
                    word-wrap: break-word;
                    hyphens: auto;
                    max-width: 100%;
                }

                .testimonials__subtext {
                    font-family: 'Outfit', sans-serif;
                    font-size: 16px;
                    color: var(--color-text-secondary);
                    font-weight: 500;
                    text-align: center;
                }

                /* Marquee Ticker */
                .testimonials__marquee {
                    width: 90%;
                    max-width: 1200px;
                    margin: 48px auto 0 auto;
                    overflow: hidden;
                    white-space: nowrap;
                    position: relative;
                    mask-image: linear-gradient(to right, transparent, black 25%, black 75%, transparent);
                    -webkit-mask-image: linear-gradient(to right, transparent, black 25%, black 75%, transparent);
                }

                .testimonials__marquee-inner {
                    display: inline-flex;
                    gap: 40px;
                    padding-right: 40px;
                    animation: marquee 40s linear infinite;
                    will-change: transform;
                }

                .marquee-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 20px;
                    background: var(--color-surface-3);
                    border-radius: 100px;
                    font-family: 'Outfit', sans-serif;
                    font-size: 14px;
                    font-weight: 700;
                    color: var(--color-text-muted);
                    cursor: default;
                    transition: all 0.3s ease;
                }

                .marquee-item:hover {
                    background: var(--color-surface);
                    color: var(--color-primary);
                    transform: translateY(-2px);
                    box-shadow: var(--shadow-sm);
                }

                @keyframes marquee {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }

                /* BENTO GRID */
                .testimonials__grid {
                    width: 100%;
                    max-width: 1200px;
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 24px;
                    margin-top: 64px;
                }

                .testimonials__col {
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                }

                .testimonials__card {
                    --x: 50%;
                    --y: 50%;
                    background: var(--color-surface);
                    border-radius: 24px;
                    padding: 40px;
                    box-shadow: var(--shadow-md);
                    display: flex;
                    flex-direction: column;
                    gap: 24px;
                    position: relative;
                    overflow: hidden;
                    opacity: 0;
                    transform: translateY(40px);
                    transition: all 0.6s cubic-bezier(0.23, 1, 0.32, 1);
                    border: 1px solid var(--color-border);
                }

                .testimonials__card::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background: radial-gradient(circle at var(--x) var(--y), rgba(249, 115, 22, 0.1), transparent 40%);
                    opacity: 0;
                    transition: opacity 0.3s ease;
                    pointer-events: none;
                }

                .testimonials__card:hover::before {
                    opacity: 1;
                }

                .testimonials__card.is-visible {
                    opacity: 1;
                    transform: translateY(0);
                }

                .testimonials__card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
                    border: 1px solid rgba(249, 115, 22, 0.2);
                }

                .testimonials__card--featured {
                    grid-column: span 2;
                    background: var(--color-surface-2);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    box-shadow: var(--shadow-lg);
                }

                .testimonials__card--featured .testimonials__quote {
                    font-size: 32px;
                    line-height: 1.2;
                }

                .testimonials__quote {
                    font-family: 'Outfit', sans-serif;
                    font-style: normal;
                    font-size: 20px;
                    line-height: 1.5;
                    font-weight: 500;
                    color: var(--color-text-primary);
                    margin: 0;
                    transition: color 0.3s ease;
                }

                .testimonials__card:hover .testimonials__quote {
                    color: var(--color-primary);
                }

                .testimonials__ai-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    background: #1A1A2E;
                    color: white;
                    padding: 4px 12px;
                    border-radius: 100px;
                    font-family: 'Outfit', sans-serif;
                    font-size: 11px;
                    font-weight: 600;
                    width: fit-content;
                }

                .testimonials__author {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .testimonials__avatar {
                    width: 48px;
                    height: 48px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-family: 'Outfit', sans-serif;
                    font-weight: 700;
                    font-size: 16px;
                    flex-shrink: 0;
                }

                .testimonials__meta {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }

                .testimonials__name {
                    font-family: 'Outfit', sans-serif;
                    font-weight: 700;
                    font-size: 16px;
                }

                .testimonials__role {
                    font-family: 'Outfit', sans-serif;
                    font-size: 13px;
                    color: #64748B;
                }

                .testimonials__verified {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    background: rgba(13, 148, 136, 0.05);
                    border: 1px solid rgba(13, 148, 136, 0.15);
                    padding: 4px 12px;
                    border-radius: 100px;
                    font-family: 'Outfit', sans-serif;
                    font-size: 11px;
                    font-weight: 600;
                    color: #0D9488;
                    margin-top: 8px;
                    width: fit-content;
                    transition: all 0.2s ease;
                }

                .testimonials__verified:hover {
                    background: rgba(13, 148, 136, 0.1);
                    transform: translateX(4px);
                }

                .star-svg {
                    transform: scale(0);
                    transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                .is-visible .star-svg {
                    transform: scale(1);
                }

                .testimonials__shimmer {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(
                        105deg,
                        transparent 30%,
                        rgba(249, 115, 22, 0.05) 45%,
                        rgba(249, 115, 22, 0.05) 55%,
                        transparent 70%
                    );
                    background-size: 200% 100%;
                    animation: shimmer 4s infinite linear;
                    pointer-events: none;
                }

                @keyframes shimmer {
                    0% { background-position: 150% 0; }
                    100% { background-position: -50% 0; }
                }

                /* CTA CARD */
                .testimonials__card--cta {
                    grid-column: span 3;
                    background: #1A1A2E;
                    color: white;
                    display: flex;
                    flex-direction: row;
                    justify-content: space-between;
                    align-items: center;
                    text-align: left;
                    border: none;
                    padding: 48px 64px;
                }

                .testimonials__card--cta::after {
                    content: '';
                    position: absolute;
                    inset: 0;
                    background-image: radial-gradient(rgba(249, 115, 22, 0.15) 1px, transparent 1px);
                    background-size: 20px 20px;
                    opacity: 0.5;
                    animation: floatBg 20s linear infinite;
                }

                @keyframes floatBg {
                    0% { background-position: 0 0; }
                    100% { background-position: 100px 100px; }
                }

                .cta-heading {
                    font-family: 'Outfit', sans-serif;
                    font-size: 32px;
                    font-weight: 800;
                    margin-bottom: 8px;
                    position: relative;
                    z-index: 1;
                    color: #FFFFFF;
                }

                .cta-subtext {
                    font-family: 'Outfit', sans-serif;
                    font-size: 16px;
                    color: #94A3B8;
                    margin-bottom: 0;
                    position: relative;
                    z-index: 1;
                }

                .cta-button {
                    background: #F97316;
                    color: white;
                    border: none;
                    padding: 12px 28px;
                    border-radius: 100px;
                    font-family: 'Outfit', sans-serif;
                    font-weight: 700;
                    font-size: 14px;
                    cursor: pointer;
                    box-shadow: 0 0 20px rgba(249, 115, 22, 0.3);
                    animation: ctaPulse 2s infinite;
                    position: relative;
                    z-index: 1;
                }

                @keyframes ctaPulse {
                    0% { transform: scale(1); box-shadow: 0 0 20px rgba(249, 115, 22, 0.3); }
                    50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(249, 115, 22, 0.5); }
                    100% { transform: scale(1); box-shadow: 0 0 20px rgba(249, 115, 22, 0.3); }
                }

                /* RESPONSIVENESS */
                @media (max-width: 1024px) {
                    .testimonials__grid { grid-template-columns: 1fr 1fr; }
                    .testimonials__card--featured { grid-column: span 2; }
                }

                @media (max-width: 768px) {
                    .testimonials { padding: 80px 16px; }
                    .testimonials__grid { grid-template-columns: 1fr; gap: 16px; }
                    .testimonials__card--featured { grid-column: span 1; }
                    .testimonials__card--cta { padding: 32px 24px; flex-direction: column; text-align: center; gap: 24px; grid-column: span 1; }
                }

                @media (max-width: 480px) {
                    .testimonials__card--featured .testimonials__quote { font-size: 24px; }
                }
            `}</style>

            <div className="testimonials__header">
                <div className="testimonials__pill">
                    <span className="pulsing-dot" />
                    Live Reviews
                </div>
                <h2 className="testimonials__heading">10,000+ teams. Zero regrets.</h2>
                <p className="testimonials__subtext">
                    4.9/5 · <ReviewCounter targetCount={800} /> verified reviews · Updated daily
                </p>

                <div className="testimonials__marquee">
                    <div className="testimonials__marquee-inner">
                        {[1, 2, 3, 4].map(set => (
                            <React.Fragment key={set}>
                                <div className="marquee-item">
                                    <Star size={14} fill="#F97316" color="#F97316" />
                                    <span>4.9 on G2</span>
                                </div>
                                <div className="marquee-item">
                                    <CheckCircle size={14} color="#22C55E" />
                                    <span>800+ reviews</span>
                                </div>
                                <div className="marquee-item">
                                    <Trophy size={14} color="#FACC15" />
                                    <span>#1 on ProductHunt</span>
                                </div>
                                <div className="marquee-item">
                                    <MessageSquare size={14} color="#3B82F6" />
                                    <span>Capterra Top 20</span>
                                </div>
                                <div className="marquee-item">
                                    <Star size={14} fill="#F97316" color="#F97316" />
                                    <span>4.8 on AppSumo</span>
                                </div>
                                <div className="marquee-item">
                                    <Rocket size={14} color="#8B5CF6" />
                                    <span>10k Active Teams</span>
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>

            <div className="testimonials__grid">
                <TestimonialCard data={testimonialsData[0]} featured index={0} />
                <TestimonialCard data={testimonialsData[1]} index={1} />
                <TestimonialCard data={testimonialsData[2]} index={2} />
                <TestimonialCard data={testimonialsData[3]} index={3} />
                <TestimonialCard data={testimonialsData[4]} index={4} />

                <div className="testimonials__card testimonials__card--cta is-visible" style={{ transitionDelay: '500ms' }}>
                    <div className="cta-left">
                        <h3 className="cta-heading">Ready to optimize your workflow?</h3>
                        <p className="cta-subtext">Join 10,000+ teams shipping faster every day.</p>
                    </div>
                    <button className="cta-button" onClick={handleCTAClick}>Get Started Free</button>
                </div>
            </div>
        </section>
    );
};

export default TestimonialsSection;
