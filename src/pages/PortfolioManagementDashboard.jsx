import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProjectsManagementPanel from '@/components/ProjectsManagementPanel';
import TeamRosterManagementPanel from '@/components/TeamRosterManagementPanel';
import { getAllProjectStories, getAllTeamRoster, portfolioServices } from '@/lib/portfolioContent';

const layoutTemplates = [
  {
    name: 'Editorial',
    description: 'Alternating full-width frames and paired compositions for weddings and events.',
  },
  {
    name: 'Cinematic',
    description: 'Hero-led sequences with video embeds and dramatic pacing for music videos.',
  },
  {
    name: 'Grid',
    description: 'Clean modular presentation for portraits, headshots, and repeatable campaigns.',
  },
  {
    name: 'Minimal',
    description: 'Large single images with deliberate whitespace for premium brand work.',
  },
  {
    name: 'Custom',
    description: 'Schema-ready drag-and-drop layout mode powered by per-row JSON configuration.',
  },
];

export default function PortfolioManagementDashboard() {
  const projectStories = getAllProjectStories();
  const teamRoster = getAllTeamRoster();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Portfolio Management</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          OTG Icons now runs on a story-first portfolio architecture: service category, specialty, and project story. Use this area to shape the public experience and the admin workflow behind it.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{portfolioServices.length} Service Categories</CardTitle>
            <CardDescription>Photography and videography are each organized into specialty tabs.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {portfolioServices.map((service) => service.title).join(' · ')}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{projectStories.length} Project Stories</CardTitle>
            <CardDescription>Each story supports hero media, narrative copy, mixed gallery blocks, and related-project discovery.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Featured projects receive hero placement, larger cards, and search-forward priority.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{teamRoster.length} Team Profiles</CardTitle>
            <CardDescription>Reusable roster entries connect OTG crew members to project stories.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Team members can be surfaced on story pages and filtered in project list views.
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="projects" className="w-full">
        <TabsList className="mb-6 flex h-auto flex-wrap">
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="templates">Layout Templates</TabsTrigger>
          <TabsTrigger value="team">Team Roster</TabsTrigger>
          <TabsTrigger value="schema">Schema Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="projects">
          <ProjectsManagementPanel />
        </TabsContent>

        <TabsContent value="templates" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {layoutTemplates.map((template) => (
            <Card key={template.name}>
              <CardHeader>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription>{template.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="team" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="md:col-span-2 xl:col-span-4">
            <TeamRosterManagementPanel />
          </div>
        </TabsContent>

        <TabsContent value="schema">
          <Card>
            <CardHeader>
              <CardTitle>Schema-Ready Fields</CardTitle>
              <CardDescription>
                The new editor aligns to the requested `projects`, `project_media`, `project_videos`, `team_members`, and `project_team` structure.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>Core project fields include title, subtitle, date, location, story text, categories, sub-categories, tags, services provided, gear notes, SEO, status, feature flags, and client gallery controls.</p>
              <p>Gallery rows are modeled as ordered media/video blocks so editorial layouts can render as full-width heroes, pairs, triptychs, detail strips, or embedded video moments.</p>
              <p>Team roster data is normalized for reuse across projects and future profile pages.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
