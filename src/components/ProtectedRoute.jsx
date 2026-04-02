import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser, userRole, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#050505] text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-[#C41E3A] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-bold tracking-widest uppercase text-white/50">Verifying Access...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    console.log('ProtectedRoute: No current user, redirecting to login.');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Defensive check for role
  const currentRole = userRole || 'member';
  console.log(`ProtectedRoute: Checking access for role '${currentRole}'. Allowed: ${allowedRoles?.join(', ')}`);

  if (allowedRoles && !allowedRoles.includes(currentRole)) {
    console.log(`ProtectedRoute: Access denied for role '${currentRole}'. Redirecting to unauthorized.`);
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}