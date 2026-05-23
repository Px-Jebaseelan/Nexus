import React, { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from './ui/Modal';
import { Send, CheckCircle, User, Mail, Building, MessageSquare } from 'lucide-react';

const ContactModal = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          webhookType: 'developer_contact'
        }),
      });

      if (!response.ok) throw new Error('Webhook failed');
      
      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (error) {
      setIsSubmitting(false);
      toast.error('Failed to send message. Please try again later.');
    }
  };

  const handleClose = () => {
    onClose();
    // Reset state after closure animation
    setTimeout(() => {
      setIsSuccess(false);
      setFormData({ name: '', email: '', company: '', message: '' });
    }, 300);
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title={isSuccess ? "" : "Reach out to Team Nexus"}
      size="md"
    >
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');

          .contact-form {
            display: flex;
            flex-direction: column;
            gap: 20px;
            font-family: 'Outfit', sans-serif;
          }

          .form-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .form-group label {
            font-size: 13px;
            font-weight: 600;
            color: #4B5563;
            display: flex;
            align-items: center;
            gap: 6px;
          }

          .input-wrapper {
            position: relative;
          }

          .input-wrapper input, 
          .input-wrapper textarea {
            width: 100%;
            padding: 12px 14px;
            border-radius: 10px;
            border: 1.5px solid #E5E7EB;
            font-family: 'Outfit', sans-serif;
            font-size: 15px;
            transition: all 0.2s ease;
            box-sizing: border-box;
            background: #F9FAFB;
          }

          .input-wrapper input:focus, 
          .input-wrapper textarea:focus {
            outline: none;
            border-color: #F97316;
            background: #FFFFFF;
            box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.1);
          }

          .submit-btn {
            background: linear-gradient(135deg, #F97316 0%, #EA580C 100%);
            color: white;
            padding: 14px;
            border-radius: 10px;
            border: none;
            font-size: 16px;
            font-weight: 700;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
            margin-top: 10px;
          }

          .submit-btn:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 10px 20px -5px rgba(249, 115, 22, 0.4);
          }

          .submit-btn:active {
            transform: scale(0.98);
          }

          .submit-btn:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          /* Success State */
          .success-state {
            text-align: center;
            padding: 40px 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            animation: fadeIn 0.4s ease;
          }

          .success-icon {
            color: #10B981;
            margin-bottom: 8px;
          }

          .success-state h3 {
            font-size: 24px;
            font-weight: 800;
            color: #1A1A2E;
            margin: 0;
            letter-spacing: -0.02em;
          }

          .success-state p {
            color: #6B7280;
            font-size: 16px;
            line-height: 1.5;
            max-width: 320px;
            margin: 0 auto 20px;
          }

          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .spinner {
            width: 20px;
            height: 20px;
            border: 3px solid rgba(255,255,255,0.3);
            border-top-color: white;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}
      </style>

      {isSuccess ? (
        <div className="success-state">
          <CheckCircle className="success-icon" size={64} strokeWidth={1.5} />
          <h3>Message Sent!</h3>
          <p>Thanks for reaching out. A Nexus team member will get back to you within 24 hours.</p>
          <button className="submit-btn" style={{ width: '100%' }} onClick={handleClose}>
            Close
          </button>
        </div>
      ) : (
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label><User size={14} /> Full Name</label>
            <div className="input-wrapper">
              <input 
                type="text" 
                placeholder="John Doe" 
                required 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>

          <div className="form-group">
            <label><Mail size={14} /> Work Email</label>
            <div className="input-wrapper">
              <input 
                type="email" 
                placeholder="john@company.com" 
                required 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          <div className="form-group">
            <label><Building size={14} /> Company Name</label>
            <div className="input-wrapper">
              <input 
                type="text" 
                placeholder="Nexus Corp" 
                required 
                value={formData.company}
                onChange={(e) => setFormData({...formData, company: e.target.value})}
              />
            </div>
          </div>

          <div className="form-group">
            <label><MessageSquare size={14} /> How can we help?</label>
            <div className="input-wrapper">
              <textarea 
                rows="4" 
                placeholder="Tell us about your team's needs..." 
                required 
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-btn" 
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <div className="spinner" />
            ) : (
              <>
                <Send size={18} />
                Send Message
              </>
            )}
          </button>
        </form>
      )}
    </Modal>
  );
};

export default ContactModal;
