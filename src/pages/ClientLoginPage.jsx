import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

export default function ClientLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signInWithPassword, currentUser, userRole, getRedirectPath } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (currentUser) {
      navigate(getRedirectPath(userRole) || '/');
    }
  }, [currentUser, userRole, navigate, getRedirectPath]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { error } = await signInWithPassword(email, password);
      
      if (error) throw error;

      toast({
        title: "Login Successful",
        description: "Welcome back to the client portal!",
      });

      navigate('/client-dashboard');
      
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message,
      });
      setIsLoading(false);
    } 
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black dark px-4 relative overflow-hidden">
      {/* Cinematic background elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#C41E3A]/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#C41E3A]/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl relative z-10"
      >
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-6 text-sm"
        >
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tighter mb-2">CLIENT LOGIN</h1>
          <p className="text-white/50 text-sm">Access your cinematic projects and deliverables.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/70">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#C41E3A] transition-colors"
              required
              placeholder="Enter your client email"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-white/70">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#C41E3A] transition-colors"
              required
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 disabled:opacity-50 flex justify-center items-center"
          >
            {isLoading ? "Authenticating..." : "Sign In to Portal"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}