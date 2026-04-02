import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { supabase } from '@/lib/customSupabaseClient';
import { ArrowLeft, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useVideoComments } from '@/hooks/useVideoComments';
import { useRevisions } from '@/hooks/useRevisions';
import { useDeliverables } from '@/hooks/useDeliverables';

import CommentTimeline from '@/components/CommentTimeline';
import CommentPanel from '@/components/CommentPanel';
import AddCommentModal from '@/components/AddCommentModal';
import RevisionHistory from '@/components/RevisionHistory';
import DeliverablesLocker from '@/components/DeliverablesLocker';

export default function ProjectReviewPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentUser, isAdmin } = useAuth();
  
  const [project, setProject] = useState(null);
  const [loadingProj, setLoadingProj] = useState(true);
  
  // Video Player State
  const playerRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  
  // Data Hooks
  const { comments, loading: commentsLoading, addComment, addReply, updateComment } = useVideoComments(projectId);
  const { revisions, getRevisions } = useRevisions(projectId);
  const { deliverables, getDeliverables, downloadDeliverable } = useDeliverables(projectId);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeRevision, setActiveRevision] = useState(null);

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .eq('id', projectId)
          .single();

        if (error) throw error;
        setProject(data);
        
        await getRevisions();
        await getDeliverables();
      } catch (error) {
        console.error('Error:', error);
        toast({ title: 'Error loading project', variant: 'destructive' });
      } finally {
        setLoadingProj(false);
      }
    };
    fetchProjectData();
  }, [projectId, toast, getRevisions, getDeliverables]);

  // Set active revision to the latest one by default
  useEffect(() => {
    if (revisions.length > 0 && !activeRevision) {
      setActiveRevision(revisions[0]);
    }
  }, [revisions, activeRevision]);

  const handleSeek = (timeInSeconds) => {
    if (playerRef.current) {
      playerRef.current.seekTo(timeInSeconds, 'seconds');
      setCurrentTime(timeInSeconds);
      setPlaying(false);
    }
  };

  const handleResolveComment = async (commentId, resolved) => {
    const res = await updateComment(commentId, { resolved });
    if (res.success) {
      toast({ title: resolved ? "Marked as resolved" : "Reopened" });
    }
  };

  if (loadingProj || commentsLoading) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading portal...</div>;
  }
  
  if (!project) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Project not found</div>;
  }

  const showDeliverables = project.status === 'Approved' || project.status === 'Completed';
  // Use revision media if available, fallback to placeholder
  const videoUrl = activeRevision?.media_url || "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

  return (
    <div className="min-h-screen bg-black dark text-white flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="border-b border-white/10 p-3 flex items-center justify-between bg-[#0a0a0a] z-20 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-lg font-bold leading-tight">{project.title}</h1>
            <span className="text-[10px] text-white/50 uppercase tracking-widest">{project.status}</span>
          </div>
        </div>
      </header>

      {/* Main Content - Side by Side on Desktop */}
      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
        
        {/* Left: Video Player Area */}
        <div className="w-full lg:w-[70%] bg-[#050505] flex flex-col relative border-r border-white/10 overflow-hidden">
          <div className="relative w-full aspect-video max-h-[60vh] bg-black mx-auto flex-shrink-0 flex items-center justify-center">
            <ReactPlayer
              ref={playerRef}
              url={videoUrl}
              width="100%"
              height="100%"
              controls
              playing={playing}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onProgress={({ playedSeconds }) => setCurrentTime(playedSeconds)}
              onDuration={(d) => setDuration(d)}
              style={{ position: 'absolute', top: 0, left: 0 }}
            />
            {/* Timeline Overlay */}
            <CommentTimeline 
              comments={comments} 
              duration={duration} 
              onSeek={handleSeek} 
            />
          </div>
          
          <div className="p-6 bg-[#0a0a0a] flex-1 overflow-y-auto custom-scrollbar">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-white/10 pb-6 gap-4">
              <div>
                <h2 className="text-xl font-bold mb-1">Project Details</h2>
                <p className="text-white/60 text-sm max-w-2xl leading-relaxed">{project.description || 'Review the latest cut of your project and leave feedback with timestamps.'}</p>
              </div>
              <button 
                onClick={() => { setPlaying(false); setIsAddModalOpen(true); }}
                className="bg-[#C41E3A] hover:bg-[#a01830] text-white px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors whitespace-nowrap shadow-lg shadow-[#C41E3A]/20"
              >
                <Plus size={18} /> Add Feedback
              </button>
            </div>
            
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-bold mb-4 uppercase tracking-wider text-white/40">Project Workflow</h3>
                
                {showDeliverables && (
                  <div className="mb-6">
                    <DeliverablesLocker 
                      deliverables={deliverables} 
                      onDownload={downloadDeliverable} 
                      currentUser={currentUser}
                    />
                  </div>
                )}

                <RevisionHistory 
                  revisions={revisions} 
                  activeRevisionId={activeRevision?.id}
                  onSelectRevision={setActiveRevision}
                />
              </div>

              <div>
                <h3 className="text-sm font-bold mb-4 uppercase tracking-wider text-white/40">Associated Assets</h3>
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="aspect-square bg-white/5 rounded-lg border border-white/10 flex items-center justify-center text-white/30 text-xs hover:border-white/30 cursor-pointer transition-colors">
                      Asset {i}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Comments Panel */}
        <div className="w-full lg:w-[30%] bg-[#0a0a0a] flex flex-col h-[50vh] lg:h-full shrink-0">
          <div className="p-4 border-b border-white/10 font-bold flex justify-between items-center bg-[#111]">
            <span>Feedback Timeline</span>
            <span className="text-xs bg-white/10 px-2 py-1 rounded-full">{comments.length}</span>
          </div>
          
          <CommentPanel 
            comments={comments} 
            currentUser={currentUser}
            isAdmin={isAdmin}
            onAddReply={addReply}
            onResolveComment={handleResolveComment}
            onSeek={handleSeek}
          />
        </div>
      </div>

      <AddCommentModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        projectId={projectId}
        currentTime={currentTime}
        currentUser={currentUser}
        onCommentAdded={addComment}
      />
    </div>
  );
}