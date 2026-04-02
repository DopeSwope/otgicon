import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { Play, Clock, LogOut, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function ClientDashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { currentUser, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!currentUser) {
      navigate('/client-login');
      return;
    }
    fetchProjects();
  }, [currentUser, navigate]);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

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
      navigate('/client-login');
    }
  };

  return (
    <div className="min-h-screen bg-black dark text-white p-6 md:p-12 relative">
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="flex justify-between items-center mb-12 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Client Portal</h1>
            <p className="text-white/50 mt-1">Welcome back. Here are your latest projects.</p>
          </div>
          <button 
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-colors disabled:opacity-50"
          >
            {isLoggingOut ? <Loader2 size={18} className="animate-spin" /> : <LogOut size={18} />}
            <span className="text-sm font-medium">{isLoggingOut ? 'Exiting...' : 'Logout'}</span>
          </button>
        </header>

        {loading ? (
          <div className="text-center py-20 text-white/50">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/20 rounded-2xl bg-white/5">
            <h3 className="text-xl font-medium mb-2">No Projects Found</h3>
            <p className="text-white/50">There are currently no projects assigned to your account.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => navigate(`/project/${project.id}`)}
                className="group cursor-pointer bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden hover:border-[#C41E3A]/50 transition-all duration-300"
              >
                <div className="aspect-video bg-white/5 relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                  <Play className="w-12 h-12 text-white/20 group-hover:text-[#C41E3A] group-hover:scale-110 transition-all duration-300 z-20" />
                </div>
                <div className="p-5 relative z-20 bg-[#0a0a0a]">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold truncate pr-4">{project.title}</h3>
                    <span className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold rounded-full bg-white/10 text-white/80 whitespace-nowrap">
                      {project.status}
                    </span>
                  </div>
                  <p className="text-sm text-white/50 line-clamp-2 mb-4">{project.description || 'No description provided.'}</p>
                  <div className="flex items-center text-xs text-white/40 gap-1.5">
                    <Clock size={12} />
                    <span>Updated {new Date(project.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}