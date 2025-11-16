import React from 'react';
import LoadingSpinner from './LoadingSpinner';

export default function Button({
  children,
  type = 'button',
  onClick,
  Icon,
  isLoading = false,
  variant = 'primary',
}) {
  const baseStyle =
    'flex items-center justify-center gap-2 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const styles = {
    primary:
      'bg-primary text-white hover:bg-primary-hover focus:ring-primary',
    secondary:
      'bg-secondary text-white hover:bg-green-600 focus:ring-secondary',
    light:
      'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-primary',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isLoading}
      className={`${baseStyle} ${styles[variant]} ${
        isLoading ? 'opacity-75 cursor-not-allowed' : ''
      }`}
    >
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        Icon && <Icon className="h-5 w-5" aria-hidden="true" />
      )}
      {children}
    </button>
  );
}