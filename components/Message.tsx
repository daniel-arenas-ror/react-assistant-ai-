
import React from 'react';
import { Message, MessageSender } from '../types';
import { cn } from '../utils/cn';
import Markdown from 'react-markdown'

interface MessageProps {
  message: Message;
  assistantAvatarUrl: string;
  themeColor: string;
}

const MessageComponent: React.FC<MessageProps> = ({ message, assistantAvatarUrl, themeColor }) => {
  const isUser = message.sender === MessageSender.USER;
  const themeBgColor = `bg-${themeColor}`;

  // Basic markdown-to-html for bold and code blocks
  const formatText = (text: string) => {
    // Escape HTML to prevent XSS
    let escapedText = text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    // Replace markdown
    escapedText = escapedText
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/`([^`]+)`/g, '<code class="bg-gray-200 text-gray-800 px-1 py-0.5 rounded text-sm">$1</code>'); // Inline code
    
    return { __html: escapedText };
  };

  if (message.text === '') return null; // Don't render empty streaming placeholders

  return (
    <div className={cn('flex items-end space-x-2', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && false && (
        <img src={assistantAvatarUrl} alt="Assistant" className="w-8 h-8 rounded-full self-start" />
      )}
      <div
        className={cn(
          'max-w-[80%] p-3 rounded-2xl',
          isUser
            ? 'bg-gray-200 text-gray-800 rounded-br-none'
            : `${themeBgColor} text-white rounded-bl-none`
        )}
      >
        <p className="text-sm whitespace-pre-wrap">
          <Markdown
          components={{
            // Override the default rendering of the <a> tag
            a: ({ node, ...props }) => (
                <a 
                  {...props} 
                  target="_blank" 
                  rel="noopener noreferrer"
                />
              )
            }}
          >
            {message.text}
          </Markdown>
        </p>
      </div>
    </div>
  );
};

export default MessageComponent;
