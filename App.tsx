
import React, { useState, useEffect, useCallback } from 'react';
import ChatWidget from './components/ChatWidget';
import ChatBubble from './components/ChatBubble';
import { getAssistantById } from './services/assistantService';
import type { Assistant } from './types';

interface AppProps {
  assistantId: string;
}

const App: React.FC<AppProps> = ({ assistantId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [assistant, setAssistant] = useState<Assistant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssistantData = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getAssistantById(assistantId);
      setAssistant(data);
      setError(null);
    } catch (err) {
      setError('Failed to load assistant data.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [assistantId]);

  useEffect(() => {
    fetchAssistantData();
  }, [fetchAssistantData]);

  const toggleChat = () => {
    setIsOpen(prev => !prev);
  };

  if (isLoading) {
    return <ChatBubble isLoading={true} onClick={() => {}} />;
  }

  if (error || !assistant) {
    return (
      <div className="fixed bottom-4 right-4 bg-red-100 text-red-800 p-4 rounded-lg shadow-lg">
        <p>Chat Error</p>
        <p className="text-sm">{error || 'Assistant not found.'}</p>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 sm:bottom-4 sm:right-4 z-50">
      {isOpen ? (
        <ChatWidget assistant={assistant} onClose={toggleChat} />
      ) : (
        <ChatBubble onClick={toggleChat} />
      )}
    </div>
  );
};

export default App;
