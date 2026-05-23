import React, { useState } from 'react';
import './Tabs.css';

/**
 * Tabs Primitive
 * @param {Array} tabs - Array of { id, label, content }
 * @param {string} variant - underline, pill
 * @param {string} defaultTab - id of the default active tab
 */
const Tabs = ({
  tabs = [],
  variant = 'underline',
  defaultTab,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  if (!tabs?.length) return null;

  return (
    <div className={`tabs-container ${className}`}>
      <div className={`tabs-list tabs-list--${variant}`} role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`tab tab--${variant} ${activeTab === tab.id ? 'tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="tabs-panels">
        {tabs.map((tab) => (
          activeTab === tab.id && (
            <div key={tab.id} role="tabpanel" className="tab-panel">
              {tab.content}
            </div>
          )
        ))}
      </div>
    </div>
  );
};

export default Tabs;
