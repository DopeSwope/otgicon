import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';
import { User, Lock, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signInWithPassword, getRedirectPath, currentUser, userRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const from = location.state?.from?.pathname;

  useEffect(() => {
    if (currentUser) {
      if (from) {
        navigate(from, { replace: true });
      } else {
        navigate(getRedirectPath(userRole) || '/');
      }
    }
  }, [currentUser, userRole, navigate, getRedirectPath, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error, data } = await signInWithPassword(email, password);
      
      if (error) throw error;

      toast({
        title: "Login Successful",
        description: "Welcome to OFFTHEGROUND.",
      });

      // Fetch user role to determine redirect
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single();

      const role = profile?.role || 'member';
      const redirectPath = getRedirectPath(role);

      if (from) {
        navigate(from, { replace: true });
      } else {
        navigate(redirectPath);
      }
      
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: "Invalid credentials. Please try again.",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050505] px-4 relative overflow-hidden font-sans">
      {/* Cinematic background elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#C41E3A]/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#C41E3A]/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.button 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 text-white/50 hover:text-white flex items-center gap-2 transition-colors z-20 text-sm font-medium uppercase tracking-wider"
      >
        <ArrowLeft size={18} /> Back to Hub
      </motion.button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl relative z-10 backdrop-blur-xl"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tighter mb-2">SECURE LOGIN</h1>
          <p className="text-white/50 text-sm">Enter your credentials to access the portal.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/50 ml-1">Email Address</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#111] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#C41E3A] transition-colors placeholder:text-white/20"
                required
                placeholder="Enter your email"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-white/50 ml-1">Passkey</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#111] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#C41E3A] transition-colors placeholder:text-white/20"
                required
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button 
              type="button" 
              onClick={() => toast({ title: 'Feature Unavailable', description: 'Please contact an administrator to reset your password.' })}
              className="text-xs text-[#C41E3A] hover:text-white transition-colors"
            >
              Forgot Credentials?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 disabled:opacity-50 flex justify-center items-center shadow-lg shadow-[#C41E3A]/20 mt-4 uppercase tracking-wider text-sm"
          >
            {isLoading ? "AUTHENTICATING..." : "AUTHORIZE ENTRY"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}