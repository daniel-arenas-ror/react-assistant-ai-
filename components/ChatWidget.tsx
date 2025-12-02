import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Assistant, Message } from '../types';
import { MessageSender } from '../types';
import MessageComponent from './Message';
import TypingIndicator from './TypingIndicator';
import { getCookie, setCookie } from '../hooks/useCookie';
import * as actionCableService from '../services/actionCableService';
import { XIcon, SendIcon } from './icons';
import { cn } from '../utils/cn';

interface ChatWidgetProps {
  assistant: Assistant;
  onClose: () => void;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ assistant, onClose }) => {
  const [conversationId, setConversationId] = useState<string>(getCookie(`conversation_id_${assistant.slug}`));
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const themeColor = assistant.themeColor || 'blue-500';

  const themeBgColor = `bg-${themeColor}`;
  const themeRingColor = `focus:ring-${themeColor}`;

  // Save chat history to localStorage
  useEffect(() => {
    console.log("Saving messages to localStorage for conversationId:", conversationId);
    console.log("messages: ", messages);

    try {
      localStorage.setItem(conversationId, JSON.stringify(messages));
    } catch (error) {
      console.error("Failed to save messages to localStorage", error);
    }
  }, [messages, conversationId]);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Set up Action Cable connection
  useEffect(() => {
    console.log("Setting up Action Cable subscription for assistant:", assistant.slug);

    if (!assistant) return;

    const handleReceivedData = (data: { id: string; type: string; content?: string; message?: string, messages?: [] }) => {
      switch (data.type) {
        case 'typing_start':
          setIsTyping(true);
          break;
        case 'typing_end':
          setIsTyping(false);
          break;
        case 'answered_message':

          setMessages(prev => [...prev, {
            id: data.id,
            text: data.content,
            sender: MessageSender.ASSISTANT,
            timestamp: Date.now(),
          }]);

          break;
        case 'user_message_added':
          const userMessage: Message = {
            id: data.id,
            text: data.content,
            sender: MessageSender.USER,
            timestamp: Date.now(),
          };

          setMessages(prev => [...prev, userMessage]);

          break;
        case 'initial_load':
          // Handle setting conversation ID if needed
          console.log("Conversation ID set to:", data.content);
          setConversationId(data.content);
          setCookie(`conversation_id_${assistant.slug}`, data.content, 30);

          data.messages?.forEach((msg: { id: string; content: string; role: string; timestamp: number }) => {
            const message: Message = {
              id: msg.id,
              text: msg.content,
              sender: msg.role === 'assistant' ? MessageSender.ASSISTANT : MessageSender.USER,
              timestamp: msg.timestamp,
            };

            setMessages(prev => [...prev, message]);
          });

          break;
        case 'error':
          console.error("Received error from backend:", data.message);
          setIsTyping(false);
          break;
      }
    };

    actionCableService.createSubscription(assistant.slug, conversationId, {
      onReceived: handleReceivedData,
    });

    // Clean up the subscription on component unmount
    return () => {
      actionCableService.unsubscribe();
    };
  }, [assistant]);

  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTyping){
      setIsTyping(false);
    }

    if (inputValue.trim() === '') return;

    try {
      actionCableService.sendMessage(
        assistant.slug,
        conversationId,
        inputValue
      );
    } catch (error) {
      console.error("Failed to send message via Action Cable:", error);
    }

    setInputValue('');
  }, [inputValue, isTyping]);

  return (
    <div className="flex flex-col w-[calc(100vw-2rem)] h-[70vh] sm:w-96 sm:h-[600px] bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 ease-in-out">
      {/* Header */}
      <div className={cn("flex items-center justify-between p-4 text-white", themeBgColor)}>
        <div className="flex items-center space-x-3">
          <img src={assistant.avatarUrl} alt={assistant.name} className="w-10 h-10 rounded-full border-2 border-white" />
          <div>
            <h3 className="font-bold text-lg">{assistant.name}</h3>
            <p className="text-sm opacity-90">{assistant.description}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20" aria-label="Close chat">
          <XIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
        <div className="flex flex-col space-y-4">
          {messages.map((msg) => (
            <MessageComponent key={msg.id} message={msg} assistantAvatarUrl={assistant.avatarUrl} themeColor={themeColor} />
          ))}
          {isTyping && <TypingIndicator assistantAvatarUrl={assistant.avatarUrl} />}
        </div>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-white">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            className={cn("flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2", themeRingColor)}
            aria-label="Chat input"
          />
          <button type="submit" disabled={!inputValue.trim()} className={cn("p-3 rounded-full text-white transition-colors duration-200", themeBgColor, 'disabled:bg-gray-300 hover:bg-opacity-90')} aria-label="Send message">
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWidget;