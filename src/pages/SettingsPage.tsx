import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    autosaveIntervalSec: 30,
    language: 'en',
    theme: 'system',
    defaultExportFormat: 'pdf',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ data: { settings: any } }>('/studio/settings')
      .then((res) => {
        if (res.data?.settings) {
          setSettings((prev) => ({ ...prev, ...res.data.settings }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiFetch('/studio/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings }),
      });
      toast.success('Settings saved');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Studio Settings</h1>
          <p className="text-sm text-muted-foreground">
            Configure autosave interval, language, and default export format.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Autosave Interval</Label>
              <Select
                value={String(settings.autosaveIntervalSec)}
                onValueChange={(v) =>
                  setSettings({ ...settings, autosaveIntervalSec: Number(v ?? 30) })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 seconds</SelectItem>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="60">60 seconds</SelectItem>
                  <SelectItem value="0">Off</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Default Export Format</Label>
              <Select
                value={settings.defaultExportFormat}
                onValueChange={(v) =>
                  setSettings({ ...settings, defaultExportFormat: v ?? 'pdf' })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF (Print-Ready)</SelectItem>
                  <SelectItem value="png">PNG (3× High-Res)</SelectItem>
                  <SelectItem value="svg">SVG (Vector)</SelectItem>
                  <SelectItem value="json">JSON (Backup)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
