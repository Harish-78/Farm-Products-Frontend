import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '@/lib/api';
import { useLabelDesignerStore } from '@/stores/useLabelDesignerStore';
import type {
  LabelItem,
  Template,
  ComplianceResult,
} from '@/types/labelDesigner';
import { DesignerToolbar } from '@/components/designer/DesignerToolbar';
import { LayersPanel } from '@/components/designer/LayersPanel';
import { CanvasStage } from '@/components/designer/CanvasStage';
import { PropertiesPanel } from '@/components/designer/PropertiesPanel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function LabelEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    canvas,
    setCanvas,
    markClean,
    isDirty,
    undo,
    redo,
    selectedLayerId,
    deleteLayer,
    updateCanvas,
  } = useLabelDesignerStore();

  const [label, setLabel] = useState<LabelItem | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [versions, setVersions] = useState<any[]>([]);
  const [compliance, setCompliance] = useState<ComplianceResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showVersions, setShowVersions] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const runValidation = useCallback(async () => {
    if (!id) return;
    try {
      const res = await apiFetch<{ data: ComplianceResult }>(`/labels/${id}/validate`);
      setCompliance(res.data);
    } catch {
      // ignore
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      apiFetch<{ data: { label: LabelItem; template: Template | null; versions: any[] } }>(
        `/labels/${id}`
      ),
      apiFetch<{ data: Template[] }>('/templates'),
    ])
      .then(([res, tRes]) => {
        setLabel(res.data.label);
        setTemplate(res.data.template);
        setVersions(res.data.versions || []);
        setTemplates(tRes.data || []);
        if (res.data.label.canvas_jsonb) {
          setCanvas(res.data.label.canvas_jsonb, true);
        }
        runValidation();
      })
      .catch((err) => {
        toast.error(err.message || 'Failed to load label');
        navigate('/labels');
      })
      .finally(() => setLoading(false));
  }, [id, navigate, setCanvas, runValidation]);

  const handleSave = useCallback(
    async (silent = false) => {
      if (!id || !label) return;
      setSaving(true);
      try {
        const res = await apiFetch<{ data: LabelItem }>(`/labels/${id}`, {
          method: 'PUT',
          body: JSON.stringify({
            canvas_jsonb: canvas,
            create_version: !silent,
          }),
        });
        setLabel(res.data);
        markClean();
        await runValidation();
        if (!silent) toast.success('Saved & version recorded');
      } catch (err: any) {
        if (!silent) toast.error(err.message || 'Save failed');
      } finally {
        setSaving(false);
      }
    },
    [id, label, canvas, markClean, runValidation]
  );

  // Autosave every 30s
  useEffect(() => {
    const timer = setInterval(() => {
      if (isDirty) {
        handleSave(true);
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [isDirty, handleSave]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave(false);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayerId) {
        e.preventDefault();
        deleteLayer(selectedLayerId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, handleSave, selectedLayerId, deleteLayer]);

  const handlePublish = async () => {
    if (!id) return;
    await handleSave(false);
    try {
      const res = await apiFetch<{ data: LabelItem }>(`/labels/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'active' }),
      });
      setLabel(res.data);
      toast.success('Label published (Active)');
    } catch (err: any) {
      toast.error(err.message || 'Publish failed');
    }
  };

  const handleExport = async (format: 'png' | 'pdf' | 'svg' | 'json' | 'video') => {
    if (!id || !label) return;
    if (format === 'video') {
      try {
        toast.info('Rendering frame-by-frame animation...');
        const res = await fetch(`/api/labels/${id}/export?format=svg`, {
          method: 'POST',
          credentials: 'include',
        });
        const svgText = await res.text();
        const img = new Image();
        const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = 720;
          c.height = Math.round((720 * img.height) / (img.width || 1));
          const ctx = c.getContext('2d');
          if (!ctx) return;

          const stream = c.captureStream(30);
          const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
          const chunks: BlobPart[] = [];
          recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.push(e.data);
          };
          recorder.onstop = () => {
            const videoBlob = new Blob(chunks, { type: 'video/webm' });
            const dlUrl = URL.createObjectURL(videoBlob);
            const a = document.createElement('a');
            a.href = dlUrl;
            a.download = `${label.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.webm`;
            a.click();
            URL.revokeObjectURL(dlUrl);
            toast.success('Exported Video Animation (.webm)');
          };

          recorder.start();
          let frame = 0;
          const totalFrames = 90; // 3 seconds at 30fps
          const drawFrame = () => {
            const progress = Math.min(1, frame / 45);
            ctx.fillStyle = canvas.background?.color || '#FAF6EE';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.save();
            ctx.globalAlpha = progress;
            const yOffset = (1 - progress) * 24;
            ctx.drawImage(img, 0, yOffset, c.width, c.height);
            ctx.restore();
            frame++;
            if (frame < totalFrames) {
              requestAnimationFrame(drawFrame);
            } else {
              recorder.stop();
            }
          };
          drawFrame();
          URL.revokeObjectURL(url);
        };
        img.src = url;
      } catch {
        toast.error('Video animation export failed');
      }
      return;
    }
    if (format === 'png') {
      // Client-side 3x high-res PNG via SVG -> Canvas
      try {
        const res = await fetch(`/api/labels/${id}/export?format=svg`, {
          method: 'POST',
          credentials: 'include',
        });
        const svgText = await res.text();
        const img = new Image();
        const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        img.onload = () => {
          const c = document.createElement('canvas');
          c.width = img.width * 3;
          c.height = img.height * 3;
          const ctx = c.getContext('2d');
          if (ctx) {
            ctx.scale(3, 3);
            ctx.drawImage(img, 0, 0);
            c.toBlob((pngBlob) => {
              if (!pngBlob) return;
              const dlUrl = URL.createObjectURL(pngBlob);
              const a = document.createElement('a');
              a.href = dlUrl;
              a.download = `${label.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
              a.click();
              URL.revokeObjectURL(dlUrl);
              toast.success('Exported 3× PNG');
            }, 'image/png');
          }
          URL.revokeObjectURL(url);
        };
        img.src = url;
      } catch {
        toast.error('PNG export failed');
      }
      return;
    }

    try {
      const response = await fetch(`/api/labels/${id}/export?format=${format}`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${label.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${format.toUpperCase()}`);
    } catch (err: any) {
      toast.error(err.message || 'Export failed');
    }
  };

  const handleRestoreVersion = async (v: number) => {
    if (!id) return;
    try {
      const res = await apiFetch<{ data: LabelItem }>(`/labels/${id}/versions/${v}/restore`, {
        method: 'POST',
      });
      setLabel(res.data);
      setCanvas(res.data.canvas_jsonb, true);
      setShowVersions(false);
      toast.success(`Restored version ${v}`);
    } catch (err: any) {
      toast.error(err.message || 'Restore failed');
    }
  };

  const handleSwitchTemplate = (t: Template) => {
    setTemplate(t);
    updateCanvas((prev) => ({
      ...prev,
      widthMm: Number(t.canvas_width_mm),
      heightMm: Number(t.canvas_height_mm),
      bleedMm: Number(t.bleed_mm),
      safeMarginMm: Number(t.safe_margin_mm),
      background: t.background_jsonb || prev.background,
    }));
    setShowTemplates(false);
    toast.success(`Switched to "${t.name}"`);
  };

  if (loading || !label) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-muted-foreground">
        Loading Label Designer Studio...
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <DesignerToolbar
        labelName={label.name}
        status={label.status}
        saving={saving}
        onBack={() => navigate('/labels')}
        onSave={() => handleSave(false)}
        onPublish={handlePublish}
        onExport={handleExport}
        onOpenVersions={() => setShowVersions(true)}
        onOpenTemplates={() => setShowTemplates(true)}
        onOpenShare={() => setShowShare(true)}
      />

      <div className="grid flex-1 grid-cols-1 md:grid-cols-[240px_1fr_280px] overflow-hidden">
        <div className="hidden md:block overflow-hidden">
          <LayersPanel />
        </div>
        <CanvasStage />
        <div className="hidden md:block overflow-hidden">
          <PropertiesPanel palette={template?.palette || []} compliance={compliance} />
        </div>
      </div>

      {/* Version History Modal */}
      <Dialog open={showVersions} onOpenChange={setShowVersions}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Version History</DialogTitle>
          </DialogHeader>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {versions.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between rounded-md border p-2.5 text-sm"
              >
                <div>
                  <div className="font-medium">Version {v.version_no}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(v.created_at).toLocaleString()}
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => handleRestoreVersion(v.version_no)}>
                  Restore
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Template Switcher Modal */}
      <Dialog open={showTemplates} onOpenChange={setShowTemplates}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Switch Template</DialogTitle>
          </DialogHeader>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {templates.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <div className="font-medium text-sm">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.description}</div>
                </div>
                <Button size="sm" onClick={() => handleSwitchTemplate(t)}>
                  Apply
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      <Dialog open={showShare} onOpenChange={setShowShare}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Label</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Label sharing is managed via studio roles (Owner, Editor, Viewer). Copy the direct link
            below to share with team members:
          </p>
          <div className="flex gap-2">
            <input
              readOnly
              className="flex-1 rounded-md border bg-muted px-3 py-1.5 text-xs font-mono"
              value={window.location.href}
            />
            <Button
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                toast.success('Link copied');
              }}
            >
              Copy
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
