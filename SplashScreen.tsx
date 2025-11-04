
import React from 'react';

const SplashScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-gray-900 to-indigo-900 text-white p-4 animate-fadeIn">
      <div className="text-center">
        <h1 className="text-6xl font-bold tracking-wider animate-pulse">UNI-IA</h1>
        <p className="mt-2 text-lg text-indigo-300">Unindo Novas Interações</p>
      </div>
      <div className="mt-12 w-32 h-32 relative">
        <div className="absolute inset-0 border-2 border-indigo-500 rounded-full animate-ping"></div>
        <div className="absolute inset-2 border-2 border-indigo-400 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute inset-4 flex items-center justify-center bg-indigo-600 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2V4a2 2 0 012-2h8zM7 8H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l4-4h2" />
            </svg>
        </div>
      </div>
      {/* FIX: Removed 'jsx' prop to fix TypeScript error. */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 1.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
