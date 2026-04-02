import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

export function useVideoComments(projectId) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  const fetchComments = useCallback(async () => {
    if (!projectId) return;
    try {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from('video_comments')
        .select(`
          *,
          profiles:user_id(name, email)
        `)
        .eq('project_id', projectId)
        .order('timestamp_seconds', { ascending: true })
        .order('created_at', { ascending: true });

      if (fetchError) throw fetchError;

      // Transform data to group threads (parents and replies)
      const parents = data.filter(c => !c.parent_comment_id);
      const replies = data.filter(c => c.parent_comment_id);

      const threadedComments = parents.map(parent => ({
        ...parent,
        replies: replies.filter(r => r.parent_comment_id === parent.id)
      }));

      setComments(threadedComments);
    } catch (err) {
      console.error(err);
      setError(err.message);
      toast({ title: 'Error fetching comments', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [projectId, toast]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const addComment = async (commentData) => {
    try {
      const { error: insertError } = await supabase
        .from('video_comments')
        .insert([commentData]);
      if (insertError) throw insertError;
      await fetchComments();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const addReply = async (replyData) => {
    return addComment(replyData);
  };

  const updateComment = async (commentId, updates) => {
    try {
      const { error: updateError } = await supabase
        .from('video_comments')
        .update(updates)
        .eq('id', commentId);
      if (updateError) throw updateError;
      await fetchComments();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  const deleteComment = async (commentId) => {
    try {
      const { error: deleteError } = await supabase
        .from('video_comments')
        .delete()
        .eq('id', commentId);
      if (deleteError) throw deleteError;
      await fetchComments();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: err.message };
    }
  };

  return {
    comments,
    loading,
    error,
    addComment,
    addReply,
    updateComment,
    deleteComment,
    refreshComments: fetchComments
  };
}