import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, RefreshCw } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { generateSecurePassword } from '@/lib/passwordGenerator';

export default function CreateMemberModal({ isOpen, onClose, onCreated }) {
  const [formData, setFormData] = useState({ username: '', email: '', full_name: '', status: 'active' });
  const [loading, setLoading] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState(null);
  const [generatedPassword, setGeneratedPassword] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setGeneratedPassword(generateSecurePassword());
    }
  }, [isOpen]);

  const handleRegeneratePassword = () => {
    setGeneratedPassword(generateSecurePassword());
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedPassword);
    toast({ title: 'Password copied to clipboard' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Mock hash for demo purposes
    const hashedPassword = btoa(generatedPassword);

    try {
      const { data, error } = await supabase
        .from('members')
        .insert([{
          username: formData.username,
          email: formData.email,
          full_name: formData.full_name,
          password_hash: hashedPassword,
          status: formData.status
        }])
        .select()
        .single();

      if (error) throw error;

      setGeneratedCredentials({ username: formData.username, password: generatedPassword });
      toast({ title: 'Member created successfully' });
      if (onCreated) onCreated();
    } catch (error) {
      toast({ title: 'Failed to create member', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({ username: '', email: '', full_name: '', status: 'active' });
    setGeneratedCredentials(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-[#0a0a0a] sticky top-0 z-10">
              <h3 className="font-bold text-lg text-white">Create New Member</h3>
              <button onClick={handleClose} className="text-white/50 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            {generatedCredentials ? (
              <div className="p-6 space-y-4">
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-500 text-sm">
                  Member created successfully! Please save these credentials.
                </div>
                <div className="space-y-2 bg-[#0a0a0a] p-4 rounded-lg border border-white/5">
                  <p className="text-sm"><span className="text-white/50">Username:</span> <span className="font-mono font-bold text-white">{generatedCredentials.username}</span></p>
                  <p className="text-sm"><span className="text-white/50">Password:</span> <span className="font-mono font-bold text-[#C41E3A]">{generatedCredentials.password}</span></p>
                </div>
                <button onClick={handleClose} className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white font-bold py-2 px-4 rounded transition-colors">Done</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Username *</label>
                  <input required type="text" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} className="w-full bg-[#1a1a1a] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-[#C41E3A]" placeholder="johndoe" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Email *</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-[#1a1a1a] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-[#C41E3A]" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Full Name</label>
                  <input type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full bg-[#1a1a1a] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-[#C41E3A]" placeholder="John Doe" />
                </div>
                
                <div className="pt-2">
                  <label className="block text-sm font-medium text-white/70 mb-1">Generated Password *</label>
                  <p className="text-xs text-white/50 mb-2">Auto-generated password - Share this with the new member. They can change it after first login.</p>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      readOnly 
                      value={generatedPassword} 
                      className="flex-1 bg-[#0a0a0a] border border-white/10 rounded px-3 py-2 text-[#C41E3A] font-mono font-bold focus:outline-none" 
                    />
                    <button 
                      type="button" 
                      onClick={copyToClipboard}
                      className="p-2 bg-[#1a1a1a] border border-white/10 rounded hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                      title="Copy to clipboard"
                    >
                      <Copy size={18} />
                    </button>
                    <button 
                      type="button" 
                      onClick={handleRegeneratePassword}
                      className="p-2 bg-[#1a1a1a] border border-white/10 rounded hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                      title="Regenerate password"
                    >
                      <RefreshCw size={18} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1 mt-2">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-[#1a1a1a] border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-[#C41E3A]">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-4">
                  <button type="button" onClick={handleClose} className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors">Cancel</button>
                  <button type="submit" disabled={loading} className="bg-[#C41E3A] hover:bg-[#a01830] text-white font-bold py-2 px-4 rounded transition-colors disabled:opacity-50">{loading ? 'Creating...' : 'Create Member'}</button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}