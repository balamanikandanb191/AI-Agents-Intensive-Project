import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import { FaRobot, FaUser } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { postChatMessage } from '../services/api';

export default function ChatAgent() {
  const [messages, setMessages] = useState([
    {
      id: 'init',
      sender: 'agent',
      text: 'Hello! I am the Smart Event Agent (SEA). Ask me to find events, summarize them, or generate content!',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { id: Date.now(), sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await postChatMessage(userMessage.text);
      const agentMessage = {
        id: Date.now() + 1,
        sender: 'agent',
        text: response.data.response,
      };
      setMessages((prev) => [...prev, agentMessage]);
    } catch (err) {
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'agent',
        text: 'Sorry, I encountered an error. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden">
      <h1 className="text-xl font-semibold p-4 border-b dark:border-gray-700 text-primary">
        Chat with SEA Agent
      </h1>
      
      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
        </AnimatePresence>
        {isLoading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about events..."
            className="flex-1 p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="p-2 rounded-lg bg-primary text-white disabled:opacity-50"
          >
            <PaperAirplaneIcon className="h-6 w-6" />
          </button>
        </div>
      </form>
    </div>
  );
}

const ChatMessage = ({ message }) => {
  const isAgent = message.sender === 'agent';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`flex items-start gap-3 ${isAgent ? '' : 'justify-end'}`}
    >
      {isAgent && (
        <div className="flex-shrink-0 p-2 bg-primary rounded-full text-white">
          <FaRobot className="h-5 w-5" />
        </div>
      )}
      <div
        className={`p-3 rounded-lg max-w-md ${
          isAgent
            ? 'bg-gray-100 dark:bg-gray-700'
            : 'bg-primary text-white'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
      </div>
      {!isAgent && (
        <div className="flex-shrink-0 p-2 bg-gray-200 dark:bg-gray-600 rounded-full">
          <FaUser className="h-5 w-5" />
        </div>
      )}
    </motion.div>
  );
};

const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="flex items-center gap-2"
  >
    <div className="flex-shrink-0 p-2 bg-primary rounded-full text-white">
      <FaRobot className="h-5 w-5" />
    </div>
    <div className="flex gap-1 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
      <span className="animate-bounce_dot_1 w-2 h-2 bg-gray-400 rounded-full"></span>
      <span className="animate-bounce_dot_2 w-2 h-2 bg-gray-400 rounded-full"></span>
      <span className="animate-bounce_dot_3 w-2 h-2 bg-gray-400 rounded-full"></span>
    </div>
    {/* Simple CSS-in-JS for animation delay */}
    <style>{`
      .animate-bounce_dot_1 { animation: bounce 1s infinite; }
      .animate-bounce_dot_2 { animation: bounce 1s infinite 0.2s; }
      .animate-bounce_dot_3 { animation: bounce 1s infinite 0.4s; }
      @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
    `}</style>
  </motion.div>
);