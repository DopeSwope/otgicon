
import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState(null);
  
  const { login, isAuthenticated, loading, error: authError } = useAdminAuth();
  const navigate = useNavigate();

  // Only redirect if fully authenticated and not currently loading the profile
  if (isAuthenticated && !loading) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);
    setIsSubmitting(true);
    
    try {
      const result = await login(email, password);
      if (!result.success) {
        setLocalError(result.error);
      }
      // If successful, onAuthStateChange in context will trigger sync and update isAuthenticated
    } catch (err) {
      setLocalError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = localError || authError;
  const isPageLoading = loading || isSubmitting;

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-card border border-border rounded-2xl shadow-xl p-8 relative z-10"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-playfair font-bold text-card-foreground mb-2">OTG Workspace</h1>
          <p className="text-muted-foreground text-sm">Sign in to manage your portfolio and leads</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {displayError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-md text-center">
              {displayError}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="admin@offtheground.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isPageLoading}
              className="bg-input/50 border-border focus:border-primary focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <a href="#" className="text-xs text-primary hover:underline" onClick={(e) => { e.preventDefault(); alert('Reset password flow to be implemented'); }}>
                Forgot password?
              </a>
            </div>
            <Input 
              id="password" 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isPageLoading}
              className="bg-input/50 border-border focus:border-primary focus:ring-primary"
            />
          </div>

          <Button type="submit" className="w-full font-medium group" disabled={isPageLoading}>
            {isPageLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Signing in...
              </span>
            ) : (
              <>
                Sign In <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
