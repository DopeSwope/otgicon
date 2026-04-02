
import React, { useEffect } from 'react';
import { useAdminTeam } from '@/hooks/useAdminTeam';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import TeamMembersPanel from '@/components/TeamMembersPanel';
import ActivityLogPanel from '@/components/ActivityLogPanel';

export default function TeamPage() {
  const { members, activity, fetchMembers, fetchActivity } = useAdminTeam();

  useEffect(() => {
    fetchMembers();
    fetchActivity();
  }, [fetchMembers, fetchActivity]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-playfair font-bold">Team & Activity</h1>
        <p className="text-muted-foreground mt-1">Manage admin access and view system logs.</p>
      </div>

      <Tabs defaultValue="members">
        <TabsList className="mb-6">
          <TabsTrigger value="members">Team Members</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <TeamMembersPanel members={members} />
        </TabsContent>

        <TabsContent value="activity">
          <ActivityLogPanel activity={activity} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
