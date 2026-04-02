import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { User, Lock, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MemberLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signInWithPassword, currentUser, userRole, getRedirectPath } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (currentUser) {
      navigate(getRedirectPath(userRole) || '/');
    }
  }, [currentUser, userRole, navigate, getRedirectPath]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const { error } = await signInWithPassword(email, password);
      if (error) throw error;
      navigate('/member-dashboard');
    } catch (error) {
      toast({
        title: "Login Failed",
        description: "Invalid credentials. Please verify your access.",
        variant: "destructive",
      });
      setLoading(false);
    } 
  };

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col justify-center items-center p-6 relative overflow-hidden font-sans">
      <div className="absolute inset-0 z-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#C41E3A]/20 via-[#050505] to-[#050505]"></div>
      
      <motion.button 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/')}
        className="absolute top-8 left-8 text-white/50 hover:text-white flex items-center gap-2 transition-colors z-20"
      >
        <ArrowLeft size={20} /> Back to Hub
      </motion.button>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold tracking-tighter text-white mb-2">MEMBER ACCESS</h1>
          <p className="text-white/50 text-sm">Secure entry for authorized members</p>
        </div>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-xl">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-white/50 ml-1">Email / Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#111] border border-white/10 rounded-xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-[#C41E3A] transition-colors placeholder:text-white/20"
                  placeholder="Enter your credential"
                  required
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
                  placeholder="••••••••"
                  required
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
              disabled={loading}
              className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white font-bold py-3.5 rounded-xl transition-all duration-300 disabled:opacity-50 hover:shadow-[0_0_20px_rgba(196,30,58,0.3)] mt-4"
            >
              {loading ? 'AUTHENTICATING...' : 'AUTHORIZE ENTRY'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}