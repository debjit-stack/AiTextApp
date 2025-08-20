import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatHeader from './components/ChatHeader';
import ChatWindow from './components/ChatWindow';
import {
  getChatListAPI,
  getChatMessagesAPI,
  createNewChatId,
  deleteChatAPI,
  getSuggestionsAPI, // Import the new function
} from './services/api';
import './App.css';

function App() {
  const [chatList, setChatList] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  const [suggestions, setSuggestions] = useState([]); // State for suggestions

  // Fetch suggestions on initial load
  useEffect(() => {
    const fetchSuggestions = async () => {
      const fetchedSuggestions = await getSuggestionsAPI();
      setSuggestions(fetchedSuggestions);
    };
    fetchSuggestions();
  }, []);

  // Effect to apply the theme to the document and save it
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Function to toggle between light and dark themes
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  // Function to load the list of chats from the server
  const loadChatList = async () => {
    try {
      const chats = await getChatListAPI();
      setChatList(chats);
      if (chats.length > 0 && !activeChatId) {
        setActiveChatId(chats[0].chatId);
      } else if (chats.length === 0) {
        handleNewChat();
      }
    } catch (error) {
      console.error('Failed to load chat list', error);
    }
  };

  // Load the chat list when the component first mounts
  useEffect(() => {
    loadChatList();
  }, []);

  // Load messages for the currently active chat
  useEffect(() => {
    if (!activeChatId) return;
    const loadMessages = async () => {
      try {
        const fetchedMessages = await getChatMessagesAPI(activeChatId);
        const formattedMessages = fetchedMessages.flatMap(item => [
          { sender: 'user', text: item.prompt },
          { sender: 'ai', text: item.generatedText }
        ]);
        setMessages(formattedMessages);
      } catch (error) {
        console.error('Failed to load messages', error);
        setMessages([]);
      }
    };
    loadMessages();
  }, [activeChatId]);

  // Handler to create a new chat
  const handleNewChat = () => {
    const newChatId = createNewChatId();
    setChatList(prev => [{ chatId: newChatId, title: 'New Chat' }, ...prev]);
    setActiveChatId(newChatId);
    setMessages([]);
  };

  // Handler to select a chat from the sidebar
  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
  };

  // Handler to delete a chat
  const handleDeleteChat = async (chatIdToDelete) => {
    try {
      await deleteChatAPI(chatIdToDelete);
      const updatedList = chatList.filter(chat => chat.chatId !== chatIdToDelete);
      setChatList(updatedList);
      if (activeChatId === chatIdToDelete) {
        if (updatedList.length > 0) {
          setActiveChatId(updatedList[0].chatId);
        } else {
          handleNewChat();
        }
      }
    } catch (error) {
      console.error('Failed to delete chat', error);
    }
  };
  
  // Handler to update the chat title after the first message
  const handleFirstMessage = (chatId, newTitle) => {
      setChatList(prev => prev.map(chat => 
        chat.chatId === chatId ? { ...chat, title: newTitle } : chat
      ));
  };

  return (
    <div className="App">
      <Sidebar
        chatList={chatList}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        activeChatId={activeChatId}
      />
      <div className="main-content">
        <ChatHeader theme={theme} toggleTheme={toggleTheme} />
        <ChatWindow
          activeChatId={activeChatId}
          messages={messages}
          setMessages={setMessages}
          onFirstMessage={handleFirstMessage}
          suggestions={suggestions} // Pass suggestions down
        />
      </div>
    </div>
  );
}

export default App;
