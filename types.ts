
export enum MessageSender {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface Message {
  id: string;
  text: string;
  sender: MessageSender;
  timestamp: number;
}

export interface Assistant {
  id: string;
  name: string;
  description: string;
  avatarUrl: string;
  initialMessage: string;
  themeColor: string;
}
