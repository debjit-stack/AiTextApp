import React from 'react';
import './ChatHeader.css';

const ChatHeader = ({ theme, toggleTheme }) => {
  return (
    <div className="chat-header">
      <div className="header-info">
        <h1>AI Assistant</h1>
        <p>Your creative and helpful companion</p>
      </div>
      <div className="header-controls">
        <div className="theme-toggle" onClick={toggleTheme}>
          <div className="theme-slider">{theme === 'dark' ? '🌙' : '☀️'}</div>
        </div>
        <div className="status-indicator"></div>
      </div>
    </div>
  );
};

export default ChatHeader;
