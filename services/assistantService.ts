import type { Assistant } from '../types';

// The backend URL is expected to be set as an environment variable.
const BACKEND_URL = process.env.BACKEND_URL;

if (!BACKEND_URL) {
  console.error("Backend URL not found. Please set the BACKEND_URL environment variable.");
}

/**
 * Fetches assistant data from the backend API.
 * @param id The ID of the assistant to fetch.
 * @returns A promise that resolves to the Assistant object.
 */
export const getAssistantById = async (id: string): Promise<Assistant> => {
  if (!BACKEND_URL) {
    throw new Error("Backend URL is not configured.");
  }

  console.log(`Fetching assistant with ID: ${id} from ${BACKEND_URL}`);
  
  try {
    // This assumes your backend has an endpoint like /api/v1/assistants/:id
    const response = await fetch(`${BACKEND_URL}/api/v1/assistants/${id}`);

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Failed to fetch assistant data. Status: ${response.status}. Body: ${errorBody}`);
    }

    const assistant: Assistant = await response.json();
    return assistant;
  } catch (error) {
    console.error(`Error fetching assistant with ID "${id}":`, error);
    // Re-throw the error so the component can handle it
    throw error;
  }
};