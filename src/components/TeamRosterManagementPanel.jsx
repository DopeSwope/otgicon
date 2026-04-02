import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getAllTeamRoster } from '@/lib/portfolioContent';
import { deleteTeamOverride, upsertTeamOverride } from '@/lib/portfolioOverrides';

const emptyMember = {
  id: '',
  name: '',
  role: '',
  photo: '',
  bio: '',
};

export default function TeamRosterManagementPanel() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingMember, setEditingMember] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  const members = useMemo(() => getAllTeamRoster(), [refreshKey]);

  const handleSave = (event) => {
    event.preventDefault();
    upsertTeamOverride(editingMember);
    setRefreshKey((key) => key + 1);
    setIsOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Team Roster</h2>
          <p className="text-sm text-muted-foreground">
            Edit the names, roles, photos, and bios that appear on project story pages.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingMember({ ...emptyMember, id: `team-${Date.now()}` });
            setIsOpen(true);
          }}
        >
          Add Team Member
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {members.map((member) => (
          <Card key={member.id}>
            <CardHeader>
              <div className="mb-3 h-16 w-16 overflow-hidden rounded-full bg-muted">
                {member.photo ? (
                  <img src={member.photo} alt={member.name} className="h-full w-full object-cover" />
                ) : null}
              </div>
              <CardTitle>{member.name}</CardTitle>
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">{member.role}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{member.bio}</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingMember(member);
                    setIsOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    deleteTeamOverride(member.id);
                    setRefreshKey((key) => key + 1);
                  }}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Team Member</DialogTitle>
          </DialogHeader>
          {editingMember && (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={editingMember.name} onChange={(event) => setEditingMember((current) => ({ ...current, name: event.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Input value={editingMember.role} onChange={(event) => setEditingMember((current) => ({ ...current, role: event.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Photo URL</Label>
                <Input value={editingMember.photo} onChange={(event) => setEditingMember((current) => ({ ...current, photo: event.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Bio</Label>
                <Textarea value={editingMember.bio} onChange={(event) => setEditingMember((current) => ({ ...current, bio: event.target.value }))} className="min-h-[120px]" />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Team Member</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
