
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function ProtectedAdminRoute({ children, requiredRole }) {
  const { currentUser, isLoading, isAuthenticated } = useAdminAuth();
  const location = useLocation();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (requiredRole && currentUser?.role !== requiredRole && currentUser?.role !== 'Owner') {
    setTimeout(() => {
      toast({
        title: "Permission Denied",
        description: "You don't have access to this section.",
        variant: "destructive",
      });
    }, 100);
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}
