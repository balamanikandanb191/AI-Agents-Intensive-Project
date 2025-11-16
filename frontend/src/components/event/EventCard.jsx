import React from 'react';
import { motion } from 'framer-motion';
import { CalendarIcon, MapPinIcon, UserGroupIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function EventCard({ event, onDelete }) {
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm(`Are you sure you want to delete "${event.eventName}"?`)) {
      onDelete(event._id);
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.3 }}
    >
      <Link
        to={`/event/${event._id}`}
        className="block bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden"
      >
        <div className="p-5">
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-bold text-primary dark:text-secondary mb-2">
              {event.eventName}
            </h3>
            <button 
              onClick={handleDelete}
              className="p-1 text-gray-400 hover:text-red-500"
              title="Delete Event"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
            {event.summary}
          </p>

          <div className="space-y-2 text-sm">
            <InfoItem icon={CalendarIcon} text={`${event.date} at ${event.time}`} />
            <InfoItem icon={MapPinIcon} text={event.venue} />
            <InfoItem icon={UserGroupIcon} text={event.organizer} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

const InfoItem = ({ icon: Icon, text }) => (
  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
    <Icon className="h-4 w-4 shrink-0" />
    <span className="truncate">{text}</span>
  </div>
);