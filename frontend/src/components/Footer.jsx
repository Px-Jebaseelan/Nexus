import React from 'react';
import { Twitter, Linkedin, Github, Youtube, ExternalLink } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer-root">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

          .footer-root {
            --footer-bg: #0A0A0F;
            --footer-text: #CBD5E1;
            --footer-heading: #F8FAFC;
            --footer-accent: #F97316;
            
            background-color: var(--footer-bg);
            padding: 80px 5% 40px;
            font-family: 'Outfit', sans-serif;
            position: relative;
            overflow: hidden;
            border-top: 1px solid rgba(249, 115, 22, 0.1);
          }

          .footer-root::before {
            content: '';
            position: absolute;
            top: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 80%;
            height: 1px;
            background: linear-gradient(90deg, transparent, var(--footer-accent), transparent);
            opacity: 0.3;
          }

          .footer-container {
            max-width: 1200px;
            margin: 0 auto;
            display: grid;
            grid-template-columns: 1.5fr 1fr 1fr 1fr;
            gap: 60px;
          }

          .footer-brand-col {
            display: flex;
            flex-direction: column;
            gap: 24px;
          }

          .footer-logo {
            display: flex;
            align-items: center;
            gap: 12px;
            text-decoration: none;
          }

          .logo-box {
            width: 32px;
            height: 32px;
            background: var(--footer-accent);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: 800;
            font-size: 18px;
          }

          .logo-text {
            font-size: 24px;
            font-weight: 800;
            color: var(--footer-heading);
            letter-spacing: -0.02em;
          }

          .footer-tagline {
            font-size: 16px;
            line-height: 1.6;
            color: var(--footer-text);
            max-width: 280px;
          }

          .social-links {
            display: flex;
            gap: 16px;
          }

          .social-icon {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.05);
            display: flex;
            align-items: center;
            justify-content: center;
            color: var(--footer-text);
            transition: all 0.3s ease;
            cursor: pointer;
            border: 1px solid rgba(255, 255, 255, 0.1);
          }

          .social-icon:hover {
            background: rgba(249, 115, 22, 0.15);
            color: white;
            transform: translateY(-3px);
            border-color: rgba(249, 115, 22, 0.4);
            box-shadow: 0 4px 12px rgba(249, 115, 22, 0.2);
          }

          .footer-nav-col h4 {
            font-size: 16px;
            font-weight: 700;
            color: var(--footer-heading);
            margin-bottom: 24px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }

          .footer-links {
            list-style: none;
            padding: 0;
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .footer-links a {
            color: var(--footer-text);
            text-decoration: none;
            font-size: 15px;
            transition: color 0.2s ease;
            display: flex;
            align-items: center;
            gap: 6px;
          }

          .footer-links a:hover {
            color: var(--footer-accent);
          }

          .footer-bottom {
            margin-top: 80px;
            padding-top: 32px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: #94A3B8;
            font-size: 14px;
          }

          .status-indicator {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 6px 14px;
            background: rgba(16, 185, 129, 0.05);
            border: 1px solid rgba(16, 185, 129, 0.1);
            border-radius: 100px;
            color: #10B981;
            font-weight: 600;
            font-size: 12px;
          }

          .status-dot {
            width: 8px;
            height: 8px;
            background: #10B981;
            border-radius: 50%;
            position: relative;
          }

          .status-dot::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: inherit;
            border-radius: inherit;
            animation: pulse-green 2s ease-out infinite;
          }

          @keyframes pulse-green {
            0% { transform: scale(1); opacity: 0.8; }
            100% { transform: scale(3); opacity: 0; }
          }

          @media (max-width: 968px) {
            .footer-container {
              grid-template-columns: 1fr 1fr;
              gap: 40px;
            }
          }

          @media (max-width: 580px) {
            .footer-container {
              grid-template-columns: 1fr;
            }
            .footer-bottom {
              flex-direction: column;
              gap: 20px;
              text-align: center;
            }
          }
        `}
      </style>

      <div className="footer-container">
        <div className="footer-brand-col">
          <a href="/" className="footer-logo">
            <div className="logo-box">N</div>
            <span className="logo-text">Nexus</span>
          </a>
          <p className="footer-tagline">
            The next generation of project intelligence. Empowering teams to build the future, together.
          </p>
          <div className="social-links">
            <div className="social-icon"><Twitter size={18} /></div>
            <div className="social-icon"><Linkedin size={18} /></div>
            <div className="social-icon"><Github size={18} /></div>
            <div className="social-icon"><Youtube size={18} /></div>
          </div>
        </div>

        <div className="footer-nav-col">
          <h4>Product</h4>
          <ul className="footer-links">
            <li><a href="#features">Features</a></li>
            <li><a href="#solutions">Solutions</a></li>
            <li><a href="#roadmap">Roadmap</a></li>
            <li><a href="#security">Security</a></li>
          </ul>
        </div>

        <div className="footer-nav-col">
          <h4>Company</h4>
          <ul className="footer-links">
            <li><a href="#about">About Us</a></li>
            <li><a href="#careers">Careers</a></li>
            <li><a href="#blog">Journal</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>

        <div className="footer-nav-col">
          <h4>Legal</h4>
          <ul className="footer-links">
            <li><a href="#privacy">Privacy Policy</a></li>
            <li><a href="#terms">Terms of Service</a></li>
            <li><a href="#security">Security</a></li>
            <li><a href="#cookies">Cookie Policy</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 Nexus Inc. Crafted with precision for the future of work.</p>
        <div className="status-indicator">
          <div className="status-dot"></div>
          ALL SYSTEMS OPERATIONAL
        </div>
      </div>
    </footer>
  );
};

export default Footer;
