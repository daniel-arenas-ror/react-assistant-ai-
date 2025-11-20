
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error("Could not find root element with id 'root' to mount the chat widget.");
}

// The assistant ID is passed via a data attribute on the root element
const assistantId = rootElement.dataset.assistantId;

if (!assistantId) {
    console.error("Chat widget root element is missing 'data-assistant-id' attribute.");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    {assistantId ? <App assistantId={assistantId} /> : <div className="text-red-500 p-4">Error: Missing Assistant ID</div>}
  </React.StrictMode>
);
