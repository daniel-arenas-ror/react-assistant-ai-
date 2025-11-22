import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Assistant, Message } from '../types';
import { MessageSender } from '../types';
import MessageComponent from './Message';
import TypingIndicator from './TypingIndicator';
import { useCookie } from '../hooks/useCookie';
import * as actionCableService from '../services/actionCableService';
import { XIcon, SendIcon } from './icons';
import { cn } from '../utils/cn';

interface ChatWidgetProps {
  assistant: Assistant;
  onClose: () => void;
}

// Helper to get or create a persistent conversation ID.
const useConversationId = (assistantSlug: string): [string] => {
  const [conversationId] = useCookie(`conversation_id_${assistantSlug}`, () => `conv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
  return [conversationId];
};

const ChatWidget: React.FC<ChatWidgetProps> = ({ assistant, onClose }) => {
  const [conversationId, setConversationId] = useState<string>('');
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const streamingMessageIdRef = useRef<string | null>(null);

  const themeColor = assistant.themeColor || 'blue-500';

  const themeBgColor = `bg-${themeColor}`;
  const themeRingColor = `focus:ring-${themeColor}`;

  // Load chat history from localStorage
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem(conversationId);
      const initialMessages: Message[] = savedMessages
        ? JSON.parse(savedMessages)
        : [
            {
              id: `asst_msg_${Date.now()}`,
              text: assistant.initialMessage,
              sender: MessageSender.ASSISTANT,
              timestamp: Date.now(),
            },
          ];
      setMessages(initialMessages);
    } catch (error) {
      console.error("Failed to load or parse messages from localStorage", error);
    }
  }, [conversationId, assistant.initialMessage]);

  // Save chat history to localStorage
  useEffect(() => {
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
    if (!assistant) return;

    const handleReceivedData = (data: { id: string; type: string; content?: string; message?: string }) => {
      console.log("Received data from Action Cable:", data);

      switch (data.type) {
        case 'typing_start':
          setIsTyping(true);
          const newStreamId = `asst_msg_stream_${Date.now()}`;
          streamingMessageIdRef.current = newStreamId;
          // Add a placeholder message that will be populated with streamed content
          setMessages(prev => [...prev, {
            id: newStreamId,
            text: '',
            sender: MessageSender.ASSISTANT,
            timestamp: Date.now(),
          }]);
          break;
        case 'answered_message':
          if (streamingMessageIdRef.current && data.content) {
            setMessages(prev => prev.map(msg =>
              msg.id === streamingMessageIdRef.current ? { ...msg, text: msg.text + data.content } : msg
            ));
          }
          break;
        case 'typing_end':
          setIsTyping(false);
          streamingMessageIdRef.current = null; // Reset for the next message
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
        case 'set_conversation_id':
          // Handle setting conversation ID if needed
          console.log("Conversation ID set to:", data.content);
          setConversationId(data.content);
          break;
        case 'error':
          console.error("Received error from backend:", data.message);
          if (streamingMessageIdRef.current) {
            setMessages(prev => prev.map(msg =>
              msg.id === streamingMessageIdRef.current ? { ...msg, text: `Sorry, an error occurred: ${data.message}` } : msg
            ));
          }
          setIsTyping(false);
          streamingMessageIdRef.current = null;
          break;
      }
    };

    actionCableService.createSubscription(assistant.slug, {
      onReceived: handleReceivedData,
    });

    // Clean up the subscription on component unmount
    return () => {
      actionCableService.unsubscribe();
    };
  }, [conversationId]);

  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (isTyping){
      // remove item with id streamingMessageIdRef.current
      setMessages(prev => prev.filter(msg => msg.id !== streamingMessageIdRef.current));
      setIsTyping(false);
      streamingMessageIdRef.current = null;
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
      // Optionally, add an error message to the chat UI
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
          {isTyping && streamingMessageIdRef.current && <TypingIndicator assistantAvatarUrl={assistant.avatarUrl} />}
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