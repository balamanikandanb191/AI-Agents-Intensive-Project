
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventById, generateContent } from '../services/api';
import Shimmer from '../components/common/Shimmer';
import {
  CalendarIcon,
  MapPinIcon,
  UserGroupIcon,
  LinkIcon,
  TrophyIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import AnnouncementPreview from '../components/event/AnnouncementPreview';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [generatedContent, setGeneratedContent] = useState({
    caption: '',
    email: '',
  });
  const [isGenerating, setIsGenerating] = useState({
    caption: false,
    email: false,
  });

  useEffect(() => {
    const fetchEvent = async () => {
      setIsLoading(true);
      try {
        const response = await getEventById(id);
        setEvent(response.data);
      } catch (err) {
        console.error('Failed to fetch event', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleGenerate = async (type) => {
    setIsGenerating((prev) => ({ ...prev, [type]: true }));
    try {
      const response = await generateContent(id, type);
      setGeneratedContent((prev) => ({ ...prev, [type]: response.data.content }));
    } catch (err) {
      console.error(`Failed to generate ${type}`, err);
    } finally {
      setIsGenerating((prev) => ({ ...prev, [type]: false }));
    }
  };

  if (isLoading) {
    return <Shimmer />;
  }

  if (!event) {
    return <div>Event not found.</div>;
  }

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard"
        className="flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-primary mb-2">{event.eventName}</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
          {event.summary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DetailItem icon={CalendarIcon} label="Date & Time" value={`${event.date} at ${event.time}`} />
          <DetailItem icon={MapPinIcon} label="Venue" value={event.venue} />
          <DetailItem icon={UserGroupIcon} label="Organizer" value={event.organizer} />
          <DetailItem icon={UserGroupIcon} label="Eligibility" value={event.eligibility} />
          <DetailItem icon={TrophyIcon} label="Prizes" value={event.prizeDetails} />
          <DetailItem icon={LinkIcon} label="Registration" value={
              <a href={event.registrationLink} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline break-all">
                {event.registrationLink}
              </a>
            } />
        </div>
      </div>

      <AnnouncementPreview
        content={generatedContent}
        onGenerate={handleGenerate}
        isLoading={isGenerating}
      />
    </div>
  );
}

const DetailItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <Icon className="h-6 w-6 text-gray-500 dark:text-gray-400 mt-1" />
    <div>
      <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</h4>
      <p className="text-base font-medium text-dark-text dark:text-light-text">{value}</p>
    </div>
  </div>
);