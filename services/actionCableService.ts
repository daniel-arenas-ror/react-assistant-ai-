import { createConsumer, type Cable, type Subscription } from '@rails/actioncable';

const BACKEND_URL = process.env.BACKEND_URL;

if (!BACKEND_URL) {
  throw new Error("Backend URL not found. Please set the BACKEND_URL environment variable to use Action Cable.");
}

// Convert http(s):// URL to ws(s):// for the cable connection
const cableUrl = BACKEND_URL.replace(/^http/, 'ws') + '/cable';

let cable: Cable;
let subscription: Subscription | null = null;

export interface ActionCableCallbacks {
  onConnected?: () => void;
  onDisconnected?: () => void;
  onReceived: (data: any) => void;
}

const getCable = (): Cable => {
  if (!cable) {
    cable = createConsumer(cableUrl);
  }
  return cable;
};

export const createSubscription = (
  conversationId: string,
  callbacks: ActionCableCallbacks
): Subscription => {
  const consumer = getCable();

  // Ensure any previous subscription is removed before creating a new one
  if (subscription) {
    subscription.unsubscribe();
  }

  subscription = consumer.subscriptions.create(
    { channel: 'ConversationChannel', conversation_id: conversationId },
    {
      connected() {
        console.log('Action Cable connected for conversation:', conversationId);
        callbacks.onConnected?.();
      },
      disconnected() {
        console.log('Action Cable disconnected.');
        callbacks.onDisconnected?.();
      },
      received(data) {
        // The component is responsible for parsing the data object
        callbacks.onReceived(data);
      },
    }
  );

  return subscription;
};

export const sendMessage = (message: string) => {
  if (!subscription) {
    throw new Error("Action Cable subscription is not active. Cannot send message.");
  }
  // This calls the 'speak' method on your ConversationChannel in Rails
  subscription.perform('speak', { message });
};

export const unsubscribe = () => {
  if (subscription) {
    subscription.unsubscribe();
    subscription = null;
    console.log('Action Cable subscription removed.');
  }
};
