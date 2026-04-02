import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function UnauthorizedPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <h1 className="text-4xl font-bold mb-4 text-[#C41E3A]">Access Denied</h1>
      <p className="text-white/60 mb-8">You do not have permission to view this page.</p>
      <button 
        onClick={() => navigate(-1)}
        className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
      >
        Go Back
      </button>
    </div>
  );
}