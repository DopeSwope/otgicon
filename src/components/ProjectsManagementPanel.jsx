import React, { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Star } from 'lucide-react';
import ProjectFormModal from '@/components/ProjectFormModal';
import { getAllProjectStories } from '@/lib/portfolioContent';
import { deleteProjectOverride, upsertProjectOverride } from '@/lib/portfolioOverrides';

export default function ProjectsManagementPanel() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingProject, setEditingProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const projects = useMemo(() => {
    const items = getAllProjectStories();
    return items
      .filter((project) => (statusFilter === 'all' ? true : project.status === statusFilter))
      .filter((project) => {
        const haystack = [
          project.title,
          project.subtitle,
          project.serviceSlug,
          ...(project.specialties || []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query.toLowerCase());
      });
  }, [query, refreshKey, statusFilter]);

  const handleSaveProject = (project) => {
    upsertProjectOverride(project);
    setRefreshKey((key) => key + 1);
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (id) => {
    deleteProjectOverride(id);
    setRefreshKey((key) => key + 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Projects</h2>
          <p className="text-sm text-muted-foreground">
            Add project photos, import shared Google Drive assets, choose the gallery flow, and assign OTG crew members.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingProject(null);
            setIsModalOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, venue, service, or specialty"
            className="pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Media</TableHead>
              <TableHead>Team</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                  No projects matched that filter.
                </TableCell>
              </TableRow>
            ) : (
              projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell>
                    <div className="font-medium">{project.title}</div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      {project.subtitle}
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{project.serviceSlug}</TableCell>
                  <TableCell>{project.date}</TableCell>
                  <TableCell>
                    <Badge variant={project.status === 'published' ? 'default' : 'secondary'}>
                      {project.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{project.featured ? <Star className="h-4 w-4 fill-current text-amber-500" /> : '—'}</TableCell>
                  <TableCell>{project.gallery?.length ?? 0} blocks</TableCell>
                  <TableCell>{project.team?.length ?? 0} people</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setEditingProject(project);
                        setIsModalOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button variant="ghost" className="text-destructive" onClick={() => handleDeleteProject(project.id)}>
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ProjectFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProject(null);
        }}
        initialData={editingProject}
        onSave={handleSaveProject}
      />
    </div>
  );
}
