import React, { useState } from 'react';
import { PaperClipIcon, LinkIcon, DocumentTextIcon, CloudArrowUpIcon } from '@heroicons/react/24/solid';
import Button from '../common/Button';
import { extractEventFromData } from '../../services/api';
import toast from 'react-hot-toast';

export default function UploadForm({ onUploadSuccess, setIsLoading }) {
  const [inputType, setInputType] = useState('text'); // 'text', 'url', 'pdf'
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    toast.loading('AI Agent is extracting event...');

    const formData = new FormData();
    formData.append('type', inputType);

    if (inputType === 'text') {
      formData.append('text', text);
    } else if (inputType === 'url') {
      formData.append('url', url);
    } else if (inputType === 'pdf') {
      if (!file) {
        toast.error('Please select a PDF file.');
        setIsLoading(false);
        return;
      }
      formData.append('file', file);
    }

    try {
      const response = await extractEventFromData(formData);
      toast.dismiss();
      toast.success(response.data.message);
      onUploadSuccess(response.data.data); // Pass new event data up
      // Reset form
      setText('');
      setUrl('');
      setFile(null);
    } catch (err) {
      toast.dismiss();
      const errorMsg = err.response?.data?.error || 'Extraction failed.';
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const renderInput = () => {
    switch (inputType) {
      case 'text':
        return (
          <textarea
            rows="6"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            placeholder="Paste your event details here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        );
      case 'url':
        return (
          <input
            type="url"
            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
            placeholder="https://example.com/event-page"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        );
      case 'pdf':
        return (
          <input
            type="file"
            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary hover:file:bg-primary-100"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4 text-primary">Extract New Event</h2>
      <form onSubmit={handleSubmit}>
        {/* Input Type Tabs */}
        <div className="mb-4 flex border-b dark:border-gray-700">
          <TabButton
            icon={DocumentTextIcon}
            label="Text"
            isActive={inputType === 'text'}
            onClick={() => setInputType('text')}
          />
          <TabButton
            icon={LinkIcon}
            label="URL"
            isActive={inputType === 'url'}
            onClick={() => setInputType('url')}
          />
          <TabButton
            icon={PaperClipIcon}
            label="PDF"
            isActive={inputType === 'pdf'}
            onClick={() => setInputType('pdf')}
          />
        </div>

        {/* Dynamic Input Area */}
        <div className="mb-4 min-h-[100px]">{renderInput()}</div>

        <Button type="submit" Icon={CloudArrowUpIcon}>
          Extract Event
        </Button>
      </form>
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