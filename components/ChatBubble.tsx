
import React from 'react';
import { MessageSquareIcon, LoaderIcon } from './icons';

interface ChatBubbleProps {
  onClick: () => void;
  isLoading?: boolean;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ onClick, isLoading = false }) => {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-transform transform hover:scale-110 disabled:bg-gray-400"
      aria-label="Open chat"
    >
      {isLoading ? (
        <LoaderIcon className="w-6 h-6 animate-spin" />
      ) : (
        <MessageSquareIcon className="w-6 h-6" />
      )}
    </button>
  );
};

export default ChatBubble;
