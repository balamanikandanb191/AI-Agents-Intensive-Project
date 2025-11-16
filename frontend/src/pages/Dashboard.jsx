import React, { useState, useEffect } from 'react';
import UploadForm from '../components/agent/UploadForm';
import EventList from '../components/event/EventList';
import { getEvents, deleteEvent } from '../services/api';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const response = await getEvents();
      setEvents(response.data);
    } catch (err) {
      toast.error('Failed to fetch events.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleUploadSuccess = (newEvent) => {
    // Add the new event to the top of the list
    setEvents((prevEvents) => [newEvent, ...prevEvents]);
    fetchEvents(); // Or just add to state, but refetch ensures sync
  };

  const handleDeleteEvent = async (id) => {
    try {
      await deleteEvent(id);
      toast.success("Event deleted successfully.");
      setEvents((prevEvents) => prevEvents.filter(event => event._id !== id));
    } catch (err) {
      toast.error("Failed to delete event.");
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Event Dashboard</h1>
      
      <UploadForm 
        onUploadSuccess={handleUploadSuccess}
        setIsLoading={setIsUploading} 
      />

      <div>
        <h2 className="text-2xl font-semibold mb-4">Saved Events</h2>
        <EventList events={events} isLoading={isLoading || isUploading} onDelete={handleDeleteEvent} />
      </div>
    </div>
  );
}