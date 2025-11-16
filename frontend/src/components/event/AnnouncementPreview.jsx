import React, { useState } from 'react';
import Button from '../common/Button';
import { FaInstagram, FaWhatsapp, FaEnvelope } from 'react-icons/fa';
import { DocumentDuplicateIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function AnnouncementPreview({ content, onGenerate, isLoading }) {
  const [activeTab, setActiveTab] = useState('caption'); // 'caption', 'email'

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Generate Announcements</h2>
      
      <div className="mb-4 flex border-b dark:border-gray-700">
        <TabButton
          icon={FaInstagram}
          label="Social Media Caption"
          isActive={activeTab === 'caption'}
          onClick={() => setActiveTab('caption')}
        />
        <TabButton
          icon={FaEnvelope}
          label="Email Template"
          isActive={activeTab === 'email'}
          onClick={() => setActiveTab('email')}
        />
      </div>

      <div className="min-h-[200px] p-4 bg-gray-50 dark:bg-gray-700 rounded-md relative">
        <pre className="whitespace-pre-wrap font-sans text-sm">
          {activeTab === 'caption' && (content.caption || 'Click "Generate" to create a caption.')}
          {activeTab === 'email' && (content.email || 'Click "Generate" to create an email.')}
        </pre>

        {activeTab === 'caption' && content.caption && (
          <CopyButton onCopy={() => copyToClipboard(content.caption)} />
        )}
        {activeTab === 'email' && content.email && (
          <CopyButton onCopy={() => copyToClipboard(content.email)} />
        )}
      </div>

      <div className="mt-4">
        <Button
          onClick={() => onGenerate(activeTab)}
          isLoading={isLoading[activeTab]}
          variant={activeTab === 'caption' ? 'primary' : 'secondary'}
        >
          {`Generate ${activeTab === 'caption' ? 'Caption' : 'Email'}`}
        </Button>
      </div>
    </div>
  );
}

const TabButton = ({ icon: Icon, label, isActive, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium ${
      isActive
        ? 'border-b-2 border-primary text-primary'
        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
    }`}
  >
    <Icon className="h-5 w-5" />
    {label}
  </button>
);

const CopyButton = ({ onCopy }) => (
  <button 
    onClick={onCopy}
    className="absolute top-2 right-2 p-2 bg-gray-200 dark:bg-gray-600 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500"
    title="Copy to clipboard"
  >
    <DocumentDuplicateIcon className="h-5 w-5" />
  </button>
);