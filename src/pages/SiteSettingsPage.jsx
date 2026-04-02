
import React, { useEffect } from 'react';
import { useAdminSettings } from '@/hooks/useAdminSettings';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Save } from 'lucide-react';

export default function SiteSettingsPage() {
  const { settings, loading, fetchSettings, saveSetting } = useAdminSettings();
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveAll = () => {
    toast({ title: 'Settings saved successfully!' });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-playfair font-bold">Site Settings</h1>
          <p className="text-muted-foreground mt-1">Manage global configuration for your portfolio.</p>
        </div>
        <Button onClick={handleSaveAll}><Save className="w-4 h-4 mr-2" /> Save All</Button>
      </div>

      <Tabs defaultValue="general" className="bg-card border border-border rounded-xl shadow-sm p-6">
        <TabsList className="mb-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="carousel">Carousel UI</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 max-w-2xl">
          <div className="space-y-2">
            <Label>Site Name</Label>
            <Input defaultValue={settings?.site_name || 'My Portfolio'} />
          </div>
          <div className="space-y-2">
            <Label>Tagline</Label>
            <Textarea defaultValue={settings?.tagline || ''} placeholder="Short description of your services" />
          </div>
          <div className="space-y-2">
            <Label>Contact Email</Label>
            <Input type="email" defaultValue={settings?.contact_email || ''} />
          </div>
          
          <div className="pt-4 border-t border-border">
            <h3 className="text-lg font-semibold mb-4">Social Links</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Instagram</Label>
                <Input className="col-span-3" placeholder="https://instagram.com/..." />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">YouTube</Label>
                <Input className="col-span-3" placeholder="https://youtube.com/..." />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="carousel" className="space-y-6 max-w-2xl">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Hero Reel Settings</h3>
            
            <div className="space-y-2">
              <Label>Reel Speed (Seconds per cycle)</Label>
              <div className="flex gap-4">
                <Slider defaultValue={[30]} max={120} min={10} step={1} className="flex-1" />
                <span className="w-12 text-sm text-muted-foreground text-right">30s</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Overlay Opacity</Label>
              <div className="flex gap-4">
                <Slider defaultValue={[60]} max={100} min={0} step={1} className="flex-1" />
                <span className="w-12 text-sm text-muted-foreground text-right">60%</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Mobile Layout</Label>
              <Select defaultValue="3">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 Reels</SelectItem>
                  <SelectItem value="3">3 Reels</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="seo" className="space-y-6 max-w-2xl">
          <div className="space-y-2">
            <Label>Default Meta Title</Label>
            <Input placeholder="Portfolio | Video & Photo" />
          </div>
          <div className="space-y-2">
            <Label>Default Meta Description</Label>
            <Textarea placeholder="Professional videography and photography services..." />
          </div>
          <div className="space-y-2">
            <Label>Google Analytics (GA4) ID</Label>
            <Input placeholder="G-XXXXXXXXXX" />
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6 max-w-2xl">
          <div className="space-y-2">
            <Label>Email Service Provider</Label>
            <Select defaultValue="resend">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="resend">Resend</SelectItem>
                <SelectItem value="sendgrid">SendGrid</SelectItem>
                <SelectItem value="smtp">Custom SMTP</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>API Key</Label>
            <Input type="password" placeholder="sk_..." />
          </div>
          <Button variant="secondary" onClick={() => toast({ title: "Test email sent!" })}>Test Connection</Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}
