import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar/Sidebar';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import ChatInput from './components/ChatInput/ChatInput';
import './App.css';

const API_BASE_URL = 'http://localhost:3777/api';

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const fetchConversations = async () => {

    try {
        const { data } = await axios.get(
          `http://localhost:3777/api/chat/conversation`,
        );
        setConversations(data.data);
    } catch (error) {
      console.error("Error fetching conversations:", error.message);
    }
        
  }
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleSendMessage = async question => {
    if (!question.trim()) return;

    // Optimistically add user message
      const tempUserMessage = {
        id: Date.now(),
        role: 'user',
        content: question,
      };

      setConversations((prev) => [...prev, tempUserMessage]);
      setIsLoading(true);
    try {
      const { data } = await axios.post(
        `http://localhost:3777/api/chat/conversation`,
        {
          question: question.trim(),
        },
      );

      setConversations((prev) => [...prev, data?.data?.assistantConversation]);
      console.log(data.data);
    } catch (error) {
      console.error("Error posting conversation:", error.message);
    } finally {
      setIsLoading(false);
    }
  }
  // const handleSendMessage = async question => {
  //   // Optimistically add user message
  //   const tempUserMessage = {
  //     id: Date.now(),
  //     role: 'user',
  //     content: question,
  //   };
  //   setConversations(prev => [...prev, tempUserMessage]);
  //   setIsLoading(true);

  //   try {
  //     const response = await axios.post(`${API_BASE_URL}/chat/conversation`, {
  //       question,
  //     });
  //     if (response.data.success) {
  //       const { userConversation, assistantConversation } = response.data.data;
  //       // Replace temp message with real ones
  //       setConversations(prev => {
  //         const filtered = prev.filter(msg => msg.id !== tempUserMessage.id);
  //         return [...filtered, userConversation, assistantConversation];
  //       });
  //     }
  //   } catch (error) {
  //     console.error('Error posting conversation:', error);

  //     // Extract error message from backend response or use a realistic fallback
  //     const errorMessage =
  //       error.response?.data?.message ||
  //       'There was an error generating a response.';

  //     // Add error message to chat
  //     const errorConversation = {
  //       id: Date.now() + 1,
  //       role: 'assistant',
  //       content: errorMessage,
  //     };

  //     setConversations(prev => [...prev, errorConversation]);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  return (
    <div className='app'>
      <Sidebar />

      <main className='chat'>
        <ChatHeader />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
