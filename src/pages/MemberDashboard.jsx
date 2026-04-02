import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, Play, Download, Settings, Crown, AlertTriangle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { ensureUserProfile } from '@/lib/ensureUserProfile';
import { useToast } from '@/components/ui/use-toast';

export default function MemberDashboard() {
  const { currentUser, userRole, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profileStatus, setProfileStatus] = useState('loading'); 
  const [profileError, setProfileError] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    async function verifyProfile() {
      if (!currentUser) {
        navigate('/login');
        return;
      }
      
      try {
        console.log('MemberDashboard: Verifying profile exists before rendering...');
        await ensureUserProfile(currentUser.id, currentUser.email);
        setProfileStatus('success');
      } catch (err) {
        console.error('MemberDashboard: Profile verification failed:', err);
        setProfileError(err.message);
        setProfileStatus('error');
      }
    }
    
    verifyProfile();
  }, [currentUser, navigate]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    
    try {
      const result = await signOut();
      if (result && !result.success) {
         toast({ title: "Notice", description: "Local session cleared." });
      }
    } catch (error) {
      console.error('Logout error:', error);
      toast({ title: "Error", description: "Unexpected error during logout.", variant: "destructive" });
    } finally {
      setIsLoggingOut(false);
      navigate('/login');
    }
  };

  if (profileStatus === 'loading') {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-8 h-8 border-4 border-[#C41E3A] border-t-transparent rounded-full animate-spin" />
          <p className="text-white/50 text-sm uppercase tracking-widest font-bold">Loading Profile...</p>
        </div>
      </div>
    );
  }

  if (profileStatus === 'error') {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-6">
        <div className="bg-[#0a0a0a] border border-[#C41E3A]/50 rounded-xl p-8 max-w-md w-full text-center space-y-4">
          <AlertTriangle className="text-[#C41E3A] mx-auto" size={48} />
          <h2 className="text-xl font-bold">Profile Load Error</h2>
          <p className="text-white/60 text-sm">We encountered an issue loading your member profile. {profileError}</p>
          <button onClick={() => window.location.reload()} className="bg-[#C41E3A] text-white px-6 py-2 rounded-lg font-bold w-full hover:bg-[#a01830] transition-colors">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-[#C41E3A] selection:text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="text-[#C41E3A]" size={20} />
            <h1 className="text-lg font-bold tracking-tighter">MEMBER PORTAL</h1>
            {userRole && <span className="text-[10px] uppercase tracking-wider bg-white/10 px-2 py-1 rounded-full ml-2 text-white/50">{userRole}</span>}
          </div>
          
          <div className="flex items-center gap-6">
            <span className="text-sm text-white/60 hidden sm:block">{currentUser?.email}</span>
            <button 
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="text-sm text-white/60 hover:text-white flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {isLoggingOut ? <Loader2 size={16} className="animate-spin" /> : <LogOut size={16} />} 
              <span>{isLoggingOut ? 'Exiting...' : 'Exit'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h2 className="text-4xl font-bold mb-2">Welcome Back, Member.</h2>
          <p className="text-white/50 text-lg">Access your exclusive resources and premium content.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="group bg-[#0a0a0a] border border-white/10 hover:border-[#C41E3A]/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-12 h-12 bg-white/5 group-hover:bg-[#C41E3A]/10 rounded-xl flex items-center justify-center mb-6 transition-colors">
              <Play className="text-white group-hover:text-[#C41E3A] transition-colors" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Premium Masterclasses</h3>
            <p className="text-white/50 text-sm mb-6 leading-relaxed">Watch exclusive behind-the-scenes editing workflows and cinematography deep dives.</p>
            <span className="text-xs font-bold text-[#C41E3A] uppercase tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
              Enter Vault &rarr;
            </span>
          </motion.div>

          {/* Card 2 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="group bg-[#0a0a0a] border border-white/10 hover:border-[#C41E3A]/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-12 h-12 bg-white/5 group-hover:bg-[#C41E3A]/10 rounded-xl flex items-center justify-center mb-6 transition-colors">
              <Download className="text-white group-hover:text-[#C41E3A] transition-colors" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Asset Library</h3>
            <p className="text-white/50 text-sm mb-6 leading-relaxed">Download custom LUTs, sound design packs, and project templates for your workflow.</p>
            <span className="text-xs font-bold text-[#C41E3A] uppercase tracking-wider flex items-center gap-1 group-hover:gap-2 transition-all">
              Browse Assets &rarr;
            </span>
          </motion.div>

          {/* Card 3 */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="group bg-[#0a0a0a] border border-white/10 hover:border-[#C41E3A]/50 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            <div className="w-12 h-12 bg-white/5 group-hover:bg-[#C41E3A]/10 rounded-xl flex items-center justify-center mb-6 transition-colors">
              <Settings className="text-white group-hover:text-[#C41E3A] transition-colors" size={24} />
            </div>
            <h3 className="text-xl font-bold mb-2">Account Settings</h3>
            <p className="text-white/50 text-sm mb-6 leading-relaxed">Manage your membership details, billing preferences, and notification settings.</p>
            <span className="text-xs font-bold text-white/50 uppercase tracking-wider flex items-center gap-1 group-hover:text-white transition-colors">
              Configure &rarr;
            </span>
          </motion.div>
        </div>
      </main>
    </div>
  );
}