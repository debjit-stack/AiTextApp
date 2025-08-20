import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { generateTextAPI } from '../services/api';
import './ChatWindow.css';

const ChatWindow = ({ activeChatId, messages, setMessages, onFirstMessage, suggestions }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading || !activeChatId) return;

    const isFirstMessage = messages.length === 0;
    const userMessage = { sender: 'user', text: messageText };

    setMessages((prev) => [...prev, userMessage]);
    setPrompt('');
    setIsLoading(true);

    try {
      const data = await generateTextAPI(messageText, activeChatId);
      const aiMessage = { sender: 'ai', text: data.generatedText };
      setMessages((prev) => [...prev, aiMessage]);

      if (isFirstMessage && data.newTitle) {
        onFirstMessage(activeChatId, data.newTitle);
      }
    } catch (err) {
      const errorMessage = { sender: 'ai', text: 'Sorry, something went wrong. Please try again.' };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(prompt);
  };

  const handleQuickAction = (text) => {
    sendMessage(text);
  };
  
  const showQuickActions = messages.length === 0;

  return (
    <div className="chat-window">
      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.sender}`}>
            <div className="message-avatar">{message.sender === 'user' ? 'U' : 'AI'}</div>
            <div className="message-content">
              {message.sender === 'ai' ? (
                <ReactMarkdown>{message.text}</ReactMarkdown>
              ) : (
                <p>{message.text}</p>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message ai">
             <div className="message-avatar">AI</div>
             <div className="message-content">
                <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                </div>
             </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-input-container">
        {showQuickActions && (
          <div className="quick-actions">
            {/* --- THE FIX --- */}
            {/* Ensure suggestions is an array before trying to map it */}
            {Array.isArray(suggestions) && suggestions.map((text, index) => (
              <div key={index} className="quick-action" onClick={() => handleQuickAction(text)}>
                {text}
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className="chat-input-wrapper">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your message here..."
            className="chat-input"
            disabled={isLoading || !activeChatId}
          />
          <button type="submit" className="send-button" disabled={isLoading || !prompt.trim()}>
            →
          </button>
        </form>
        <footer className="chat-footer">
          Made with ❤️ by Debjit
        </footer>
      </div>
    </div>
  );
};

export default ChatWindow;
