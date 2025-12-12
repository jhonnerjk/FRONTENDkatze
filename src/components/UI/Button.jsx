import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

export default function Button({ 
  children, 
  to, 
  onClick, 
  type = "button", 
  variant = "primary", 
  className = "", 
  disabled = false 
}) {
    const { darkMode } = useTheme();
  
  const baseStyles = "inline-flex items-center justify-center font-bold rounded-lg transition-all duration-300 transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variants = darkMode ? {
    primary: "bg-[#ec7113] text-white hover:bg-orange-600 shadow-lg shadow-orange-900/50 focus:ring-orange-300",
    secondary: "bg-gray-800 text-white border-2 border-gray-700 hover:border-orange-300 hover:text-orange-300 focus:ring-gray-600",
    outline: "border-2 border-orange-300 text-orange-300 hover:bg-orange-900/50 hover:border-orange-300",
    ghost: "text-gray-300 hover:text-orange-300 hover:bg-gray-800",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-900/50"
  } : {
    primary: "bg-[#ec7113] text-white hover:bg-orange-600 shadow-lg shadow-orange-200 focus:ring-[#ec7113]",
    secondary: "bg-white text-[#221810] border-2 border-gray-100 hover:border-[#ec7113] hover:text-[#ec7113] focus:ring-gray-200",
    outline: "border-2 border-[#ec7113] text-[#ec7113] hover:bg-[#ec7113] hover:text-white",
    ghost: "text-gray-600 hover:text-[#ec7113] hover:bg-orange-50",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-200"
  };

  const sizes = "px-6 py-3 text-sm md:text-base";

  const classes = `${baseStyles} ${variants[variant]} ${sizes} ${className} ${disabled ? 'opacity-50 cursor-not-allowed transform-none' : ''}`;

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button 
      type={type} 
      className={classes} 
      onClick={onClick} 
      disabled={disabled}
    >
      {children}
    </button>
  );
}