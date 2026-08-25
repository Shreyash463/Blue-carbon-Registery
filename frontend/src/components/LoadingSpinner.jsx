import React from 'react';

function LoadingSpinner({ text = 'Loading...', size = 'default' }) {
  const sizeClasses = {
    small: 'w-4 h-4 border-2',
    default: 'w-8 h-8 border-3',
    large: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className={`${sizeClasses[size]} border-carbon-500 border-t-transparent rounded-full animate-spin`}></div>
      {text && <p className="text-slate-400 font-medium animate-pulse">{text}</p>}
    </div>
  );
}

export default LoadingSpinner;
