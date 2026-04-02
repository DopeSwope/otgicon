import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Key } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export default function EditMemberModal({ isOpen, onClose, member, onUpdated }) {
  const [formData, setFormData] = useState({ email: '', full_name: '', status: 'active' });
  const [loading, setLoading] = useState(false);
  const [newPassword, setNewPassword] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (member) {
      setFormData({
        email: member.email || '',
        full_name: member.full_name || '',
        status: member.status || 'active'
      });
      setNewPassword(null);
    }
  }, [member]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase
        .from('members')
        .update({
          email: formData.email,
          full_name: formData.full_name,
          status: formData.status
        })
        .eq('id', member.id);

      if (error) throw error;
      toast({ title: 'Member updated successfully' });
      onUpdated();
      onClose();
    } catch (error) {
      toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = btoa(tempPassword);
    
    try {
      const { error } = await supabase
        .from('members')
        .update({ password_hash: hashedPassword })
        .eq('id', member.id);
        
      if (error) throw error;
      setNewPassword(tempPassword);
      toast({ title: 'Password reset generated' });
    } catch (error) {
      toast({ title: 'Reset failed', variant: 'destructive' });
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${member.username}?`)) {
      try {
        const { error } = await supabase.from('members').delete().eq('id', member.id);
        if (error) throw error;
        toast({ title: 'Member deleted' });
        onUpdated();
        onClose();
      } catch (error) {
        toast({ title: 'Delete failed', variant: 'destructive' });
      }
    }
  };

  if (!member) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-[#0a0a0a] shrink-0">
              <h3 className="font-bold text-lg text-white">Edit Member: {member.username}</h3>
              <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-5 custom-scrollbar">
              <form id="edit-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Email *</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="admin-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Full Name</label>
                  <input type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="admin-input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="admin-input bg-[#111]">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </form>

              <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
                <div>
                  <h4 className="text-sm font-bold mb-2 flex items-center gap-2"><Key size={16}/> Security</h4>
                  <button type="button" onClick={handleResetPassword} className="admin-btn-secondary text-sm w-full text-left flex justify-between items-center">
                    Generate New Temporary Password
                  </button>
                  {newPassword && (
                    <div className="mt-2 p-3 bg-[#0a0a0a] rounded border border-white/5 text-sm">
                      New Password: <span className="font-mono text-[#C41E3A] font-bold ml-2">{newPassword}</span>
                    </div>
                  )}
                </div>
                
                <div className="pt-4">
                  <h4 className="text-sm font-bold text-red-500 mb-2 flex items-center gap-2"><AlertTriangle size={16}/> Danger Zone</h4>
                  <button type="button" onClick={handleDelete} className="w-full bg-red-500/10 text-red-500 hover:bg-red-500/20 px-4 py-2 rounded-lg font-medium transition-colors border border-red-500/20 text-sm">
                    Delete Member Account
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-5 border-t border-white/10 bg-[#0a0a0a] shrink-0">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-white/70 hover:text-white">Cancel</button>
              <button type="submit" form="edit-form" disabled={loading} className="admin-btn-primary">{loading ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}