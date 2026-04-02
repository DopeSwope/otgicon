import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Plus, Search, Edit2 } from 'lucide-react';
import CreateMemberModal from './CreateMemberModal';
import EditMemberModal from './EditMemberModal';

export default function AdminMembersPanel() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editMember, setEditMember] = useState(null);

  const fetchMembers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('members')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (!error && data) setMembers(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const filteredMembers = members.filter(m => 
    m.username.toLowerCase().includes(search.toLowerCase()) || 
    m.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 className="text-xl font-bold">Manage Members</h3>
        <div className="flex w-full sm:w-auto gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={16} />
            <input 
              type="text" 
              placeholder="Search members..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-input pl-10 h-10 py-1"
            />
          </div>
          <button 
            onClick={() => setIsCreateOpen(true)}
            className="admin-btn-primary flex items-center gap-2 whitespace-nowrap h-10"
          >
            <Plus size={16} /> New Member
          </button>
        </div>
      </div>

      <div className="admin-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#111] border-b border-white/10 text-white/60 uppercase tracking-wider text-xs">
              <tr>
                <th className="p-4 font-medium">Username</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Full Name</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Created</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan="6" className="p-8 text-center text-white/40">Loading members...</td></tr>
              ) : filteredMembers.length === 0 ? (
                <tr><td colSpan="6" className="p-8 text-center text-white/40">No members found.</td></tr>
              ) : filteredMembers.map(member => (
                <tr key={member.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 font-bold">{member.username}</td>
                  <td className="p-4 text-white/70">{member.email}</td>
                  <td className="p-4 text-white/70">{member.full_name || '-'}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                      member.status === 'active' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                    }`}>
                      {member.status}
                    </span>
                  </td>
                  <td className="p-4 text-white/50">{new Date(member.created_at).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <button 
                      onClick={() => setEditMember(member)}
                      className="p-2 text-white/50 hover:text-white hover:bg-white/5 rounded-md transition-colors inline-flex"
                    >
                      <Edit2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CreateMemberModal 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        onCreated={fetchMembers}
      />
      
      <EditMemberModal 
        isOpen={!!editMember} 
        onClose={() => setEditMember(null)} 
        member={editMember}
        onUpdated={fetchMembers}
      />
    </div>
  );
}