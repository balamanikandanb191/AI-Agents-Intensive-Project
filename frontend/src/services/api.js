import axios from 'axios';

// Set the base URL for the backend API
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const apiClient = axios.create({
  baseURL: API_URL,
  // ❌ DO NOT set Content-Type globally
});

// --- Event Services ---
export const getEvents = () => {
  return apiClient.get('/events');
};

export const getEventById = (id) => {
  return apiClient.get(`/events/${id}`);
};

export const deleteEvent = (id) => {
  return apiClient.delete(`/events/${id}`);
};

// --- Agent Services ---
export const extractEventFromData = (formData) => {
  return apiClient.post('/agent/extract-event', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const postChatMessage = (query) => {
  return apiClient.post('/agent/chat', { query });
};

export const generateContent = (eventId, contentType) => {
  return apiClient.post('/agent/generate-content', { eventId, contentType });
};

export default apiClient;
