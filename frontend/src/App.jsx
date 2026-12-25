import { useState, useEffect, useRef } from "react";
import axios from "axios";

import Sidebar from "./components/Sidebar/Sidebar";
import ChatHeader from "./components/ChatHeader/ChatHeader";
import MessageList from "./components/MessageList/MessageList";
import ChatInput from "./components/ChatInput/ChatInput";

import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef(null);

  // Fetch existing conversations
  const fetchConversations = async () => {
    try {
      const { data } = await api.get("/chat/conversation");

      setConversations(data.data || []);
    } catch (error) {
      console.error(
        "Error fetching conversations:",
        error.response?.data || error.message,
      );
    }
  };

  // Scroll to the latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  // Send a message
  const handleSendMessage = async (question) => {
    if (!question.trim() || isLoading) return;

    const tempUserMessage = {
      id: Date.now(),
      role: "user",
      content: question.trim(),
    };

    setConversations((prev) => [...prev, tempUserMessage]);

    setIsLoading(true);

    try {
      const { data } = await api.post("/chat/conversation", {
        question: question.trim(),
      });

      const assistantMessage = data?.data?.assistantConversation;

      if (assistantMessage) {
        setConversations((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error(
        "Error posting conversation:",
        error.response?.data || error.message,
      );

      setConversations((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            error.response?.data?.message ||
            "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="chat">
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
