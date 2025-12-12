import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function Input({ label, id, type = "text", placeholder, error, ...props }) {
    const { darkMode } = useTheme();
  
  return (
    <div className="mb-4">
      {label && (
        <label htmlFor={id} className={`block text-sm font-bold mb-1 ${
          darkMode ? 'text-white' : 'text-gray-700'
        }`}>
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        className={`w-full p-3.5 border-2 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 ${
          error 
            ? darkMode
              ? 'border-red-500 bg-gray-900 text-white focus:ring-red-900/50'
              : 'border-red-500 bg-red-50 focus:ring-red-200'
            : darkMode
              ? 'border-gray-700 bg-gray-900 text-white placeholder-gray-500 focus:border-orange-300 focus:ring-orange-900/50'
              : 'border-gray-200 bg-gray-50 focus:bg-white focus:border-primary focus:ring-orange-100'
        }`}
        placeholder={placeholder}
        {...props}
      />
      {error && <span className="text-xs text-red-500 mt-1">{error}</span>}
    </div>
  );
}