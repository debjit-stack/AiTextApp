import React, { useState, useMemo } from 'react';
import './Sidebar.css';

// Helper function to group chats by date
const groupChatsByDate = (chatList) => {
  const groups = {
    Today: [],
    Yesterday: [],
    'Last 7 Days': [],
    'Last 30 Days': [],
    Older: [],
  };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const last7Days = new Date(today);
  last7Days.setDate(last7Days.getDate() - 7);
  const last30Days = new Date(today);
  last30Days.setDate(last30Days.getDate() - 30);

  chatList.forEach(chat => {
    // Use lastUpdated from backend, fallback to now for new chats
    const chatDate = new Date(chat.lastUpdated || Date.now()); 
    if (chatDate >= today) {
      groups.Today.push(chat);
    } else if (chatDate >= yesterday) {
      groups.Yesterday.push(chat);
    } else if (chatDate >= last7Days) {
      groups['Last 7 Days'].push(chat);
    } else if (chatDate >= last30Days) {
      groups['Last 30 Days'].push(chat);
    } else {
      groups.Older.push(chat);
    }
  });

  return groups;
};


const Sidebar = ({ chatList, onNewChat, onSelectChat, onDeleteChat, activeChatId }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChats = useMemo(() => {
    // --- THE FIX ---
    // Ensure chatList is an array before trying to filter it.
    if (!Array.isArray(chatList)) {
      return [];
    }
    return chatList.filter(chat =>
      // Check if chat.title exists before calling toLowerCase()
      chat && chat.title && chat.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [chatList, searchTerm]);

  const groupedChats = useMemo(() => groupChatsByDate(filteredChats), [filteredChats]);

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  const handleDeleteClick = (e, chatId) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this chat?')) {
      onDeleteChat(chatId);
    }
  };

  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <button className="sidebar-toggle" onClick={toggleSidebar}>☰</button>
        <button className="new-chat-btn" onClick={onNewChat}>
          <span>+</span>
          <span>New Chat</span>
        </button>
      </div>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="chat-history">
        {Object.entries(groupedChats).map(([groupTitle, chats]) =>
          chats.length > 0 ? (
            <div key={groupTitle} className="history-section">
              <div className="history-section-title">{groupTitle}</div>
              {chats.map((chat) => (
                <div
                  key={chat.chatId}
                  className={`history-item ${chat.chatId === activeChatId ? 'active' : ''}`}
                  onClick={() => onSelectChat(chat.chatId)}
                >
                  <div className="history-item-icon">AI</div>
                  <div className="history-item-content">
                    <div className="history-item-title">{chat.title}</div>
                  </div>
                  <div className="history-item-actions">
                    <button className="action-btn" title="Delete" onClick={(e) => handleDeleteClick(e, chat.chatId)}>
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null
        )}
      </div>
    </div>
  );
};

export default Sidebar;
