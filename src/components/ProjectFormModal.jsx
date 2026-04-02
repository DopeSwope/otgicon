import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { getAllTeamRoster } from '@/lib/portfolioContent';
import { normalizeGoogleDriveUrl } from '@/lib/portfolioOverrides';

const emptyProject = {
  id: '',
  slug: '',
  serviceSlug: 'photography',
  title: '',
  subtitle: '',
  date: '',
  specialties: ['weddings'],
  servicesProvided: ['Photography'],
  location: { label: '', lat: '', lng: '' },
  story: '',
  gearNotes: '',
  team: [],
  coverImage: '',
  heroImage: '',
  gallery: [],
  tags: { mood: [], style: [], season: '', indoorOutdoor: '' },
  featured: false,
  status: 'draft',
  clientGallery: {
    passwordProtected: true,
    expiresAt: '',
    allowDownload: true,
    watermark: false,
  },
};

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function AssetPreview({ asset, onDelete }) {
  const image = asset.type === 'video' ? asset.thumbnail || '' : asset.src;

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div className="aspect-square overflow-hidden bg-muted">
        {image ? <img src={image} alt={asset.alt || asset.title || 'Asset'} className="h-full w-full object-cover" /> : null}
      </div>
      <div className="space-y-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="outline">{asset.type === 'video' ? 'Video' : 'Image'}</Badge>
          <Button type="button" variant="ghost" className="text-destructive" onClick={onDelete}>
            Remove
          </Button>
        </div>
        <p className="truncate text-sm text-muted-foreground">{asset.alt || asset.title || asset.src}</p>
      </div>
    </div>
  );
}

export default function ProjectFormModal({ isOpen, onClose, initialData, onSave }) {
  const [formData, setFormData] = useState(emptyProject);
  const [linkValue, setLinkValue] = useState('');
  const [linkType, setLinkType] = useState('image');
  const teamRoster = getAllTeamRoster();

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setFormData({
        ...emptyProject,
        ...initialData,
        location: { ...emptyProject.location, ...(initialData.location || {}) },
        clientGallery: { ...emptyProject.clientGallery, ...(initialData.clientGallery || {}) },
        tags: { ...emptyProject.tags, ...(initialData.tags || {}) },
      });
      return;
    }

    setFormData({
      ...emptyProject,
      id: `project-${Date.now()}`,
      gallery: [],
    });
  }, [initialData, isOpen]);

  const setField = (key, value) => setFormData((current) => ({ ...current, [key]: value }));

  const addGalleryAsset = (asset) => {
    setFormData((current) => {
      const nextGallery = [...current.gallery];
      if (asset.type === 'video') {
        nextGallery.push({ type: 'video', embedUrl: asset.src, title: asset.title || 'Imported video' });
      } else {
        nextGallery.push({ type: 'full', images: [{ src: asset.src, alt: asset.alt || current.title || 'Project image' }] });
      }

      return {
        ...current,
        coverImage: current.coverImage || asset.src,
        heroImage: current.heroImage || asset.src,
        gallery: nextGallery,
      };
    });
  };

  const handleLocalUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    for (const file of files) {
      const src = await fileToDataUrl(file);
      addGalleryAsset({
        type: file.type.startsWith('video/') ? 'video' : 'image',
        src,
        alt: file.name,
        title: file.name,
        thumbnail: file.type.startsWith('video/') ? '' : src,
      });
    }
    event.target.value = '';
  };

  const handleAddExternal = () => {
    if (!linkValue.trim()) return;

    const drive = normalizeGoogleDriveUrl(linkValue);
    const source =
      drive && linkType === 'video'
        ? drive.previewUrl
        : drive?.viewUrl || linkValue.trim();

    addGalleryAsset({
      type: linkType,
      src: source,
      alt: linkValue.trim(),
      title: drive ? 'Google Drive import' : 'External import',
      thumbnail: drive?.viewUrl,
    });
    setLinkValue('');
  };

  const removeGalleryAsset = (index) => {
    setFormData((current) => ({
      ...current,
      gallery: current.gallery.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const payload = {
      ...formData,
      slug: formData.slug || slugify(formData.title),
    };

    onSave(payload);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[94vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Project Story' : 'Create Project Story'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-8">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={formData.title} onChange={(event) => setField('title', event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Subtitle / Location Line</Label>
              <Input value={formData.subtitle} onChange={(event) => setField('subtitle', event.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>Service Category</Label>
              <select
                value={formData.serviceSlug}
                onChange={(event) => setField('serviceSlug', event.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="photography">Photography</option>
                <option value="videography">Videography</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Sub-Categories</Label>
              <Input
                value={formData.specialties.join(', ')}
                onChange={(event) =>
                  setField(
                    'specialties',
                    event.target.value.split(',').map((item) => item.trim()).filter(Boolean),
                  )
                }
                placeholder="weddings, events"
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input value={formData.date} onChange={(event) => setField('date', event.target.value)} placeholder="June 2024" />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <select
                value={formData.status}
                onChange={(event) => setField('status', event.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                value={formData.location.label}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    location: { ...current.location, label: event.target.value },
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Services Provided</Label>
              <Input
                value={formData.servicesProvided.join(', ')}
                onChange={(event) =>
                  setField(
                    'servicesProvided',
                    event.target.value.split(',').map((item) => item.trim()).filter(Boolean),
                  )
                }
                placeholder="Photography, Videography, Drone"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Story Text</Label>
            <Textarea
              value={formData.story}
              onChange={(event) => setField('story', event.target.value)}
              placeholder="2-4 sentence story block written from OTG's perspective."
              className="min-h-[120px]"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4 rounded-xl border p-5">
              <div>
                <h3 className="text-lg font-semibold">Project Media</h3>
                <p className="text-sm text-muted-foreground">
                  Add photos directly to this project, import from a public Google Drive share link, or paste any external image/video URL.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Upload From Computer</Label>
                <Input type="file" accept="image/*,video/*" multiple onChange={handleLocalUpload} />
              </div>

              <div className="grid gap-3 md:grid-cols-[140px_1fr_auto]">
                <select
                  value={linkType}
                  onChange={(event) => setLinkType(event.target.value)}
                  className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                </select>
                <Input
                  value={linkValue}
                  onChange={(event) => setLinkValue(event.target.value)}
                  placeholder="Paste Google Drive share link or direct URL"
                />
                <Button type="button" onClick={handleAddExternal}>
                  Add Link
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Shared Google Drive links are converted into embeddable preview/view URLs automatically. Full Google OAuth connection is not wired yet, but this gives you direct Drive-based project imports today.
              </p>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {formData.gallery.map((block, index) => {
                  const asset = block.type === 'video'
                    ? { type: 'video', src: block.embedUrl, title: block.title }
                    : { type: 'image', src: block.images?.[0]?.src, alt: block.images?.[0]?.alt };

                  return (
                    <AssetPreview
                      key={`${asset.src}-${index}`}
                      asset={asset}
                      onDelete={() => removeGalleryAsset(index)}
                    />
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 rounded-xl border p-5">
              <div>
                <h3 className="text-lg font-semibold">Team Assignment</h3>
                <p className="text-sm text-muted-foreground">
                  Choose the OTG crew shown on the project story page. Edit roster entries in the Team tab of portfolio management.
                </p>
              </div>

              <div className="space-y-3">
                {teamRoster.map((member) => {
                  const selected = formData.team.includes(member.id);
                  return (
                    <label key={member.id} className="flex items-start gap-3 rounded-lg border p-3">
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={(event) => {
                          setFormData((current) => ({
                            ...current,
                            team: event.target.checked
                              ? [...current.team, member.id]
                              : current.team.filter((item) => item !== member.id),
                          }));
                        }}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="font-medium">{member.name}</div>
                        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{member.role}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Cover Image URL</Label>
              <Input value={formData.coverImage} onChange={(event) => setField('coverImage', event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Hero Image URL</Label>
              <Input value={formData.heroImage} onChange={(event) => setField('heroImage', event.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Gear / Style Notes</Label>
              <Input value={formData.gearNotes} onChange={(event) => setField('gearNotes', event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Mood Tags</Label>
              <Input
                value={formData.tags.mood.join(', ')}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    tags: {
                      ...current.tags,
                      mood: event.target.value.split(',').map((item) => item.trim()).filter(Boolean),
                    },
                  }))
                }
                placeholder="cinematic, candid, bright"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <Label>Featured</Label>
                <Switch checked={formData.featured} onCheckedChange={(value) => setField('featured', value)} />
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <Label>Client Gallery Protected</Label>
                <Switch
                  checked={formData.clientGallery.passwordProtected}
                  onCheckedChange={(value) =>
                    setFormData((current) => ({
                      ...current,
                      clientGallery: { ...current.clientGallery, passwordProtected: value },
                    }))
                  }
                />
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <Label>Allow Downloads</Label>
                <Switch
                  checked={formData.clientGallery.allowDownload}
                  onCheckedChange={(value) =>
                    setFormData((current) => ({
                      ...current,
                      clientGallery: { ...current.clientGallery, allowDownload: value },
                    }))
                  }
                />
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <Label>Watermark</Label>
                <Switch
                  checked={formData.clientGallery.watermark}
                  onCheckedChange={(value) =>
                    setFormData((current) => ({
                      ...current,
                      clientGallery: { ...current.clientGallery, watermark: value },
                    }))
                  }
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Client Gallery Expiration</Label>
            <Input
              value={formData.clientGallery.expiresAt}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  clientGallery: { ...current.clientGallery, expiresAt: event.target.value },
                }))
              }
              placeholder="2026-12-01"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Project</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
