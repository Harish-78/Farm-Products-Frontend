import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import type { Template } from '@/types/labelDesigner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    apiFetch<{ data: Template[] }>('/templates')
      .then((res) => setTemplates(res.data || []))
      .catch((err) => toast.error(err.message || 'Failed to load templates'));
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Template Gallery</h1>
          <p className="text-sm text-muted-foreground">
            5 built-in premium natural farm templates with Pantone & CMYK palettes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <Card key={t.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{t.name}</CardTitle>
                  {t.is_system && <Badge variant="secondary">System</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">{t.description}</p>
                <div className="flex gap-1.5">
                  {(t.palette || []).map((c, idx) => (
                    <div
                      key={idx}
                      title={`${c.name} (${c.hex})`}
                      className="h-6 w-6 rounded-full border"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {t.canvas_width_mm}×{t.canvas_height_mm}mm • Bleed {t.bleed_mm}mm • Safe{' '}
                  {t.safe_margin_mm}mm
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
