
import React from 'react';

interface TypingIndicatorProps {
  assistantAvatarUrl: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ assistantAvatarUrl }) => {
  return (
    <div className="flex items-end space-x-2 justify-start">
      {/* <img src={assistantAvatarUrl} alt="Assistant" className="w-8 h-8 rounded-full" /> */}
      <div className="flex items-center space-x-1 bg-gray-200 p-3 rounded-2xl rounded-bl-none">
        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
      </div>
    </div>
  );
};

export default TypingIndicator;
