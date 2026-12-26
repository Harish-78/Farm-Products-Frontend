import { useLabelDesignerStore } from '@/stores/useLabelDesignerStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Undo2,
  Redo2,
  Save,
  Download,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  History,
  CheckCircle2,
  ArrowLeft,
  LayoutTemplate,
  Share2,
  Grid3X3,
  PenTool,
} from 'lucide-react';

interface DesignerToolbarProps {
  labelName: string;
  status: string;
  saving: boolean;
  onBack: () => void;
  onSave: () => void;
  onPublish: () => void;
  onExport: (format: 'png' | 'pdf' | 'svg' | 'json' | 'video') => void;
  onOpenVersions: () => void;
  onOpenTemplates: () => void;
  onOpenShare: () => void;
}

export function DesignerToolbar({
  labelName,
  status,
  saving,
  onBack,
  onSave,
  onPublish,
  onExport,
  onOpenVersions,
  onOpenTemplates,
  onOpenShare,
}: DesignerToolbarProps) {
  const {
    zoom,
    setZoom,
    showBleed,
    showSafeMargin,
    showGrid,
    previewMode,
    penMode,
    toggleGuide,
    undo,
    redo,
    historyIndex,
    history,
    isDirty,
  } = useLabelDesignerStore();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-card px-3 py-2">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onBack} title="Back to Labels">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm truncate max-w-[180px] sm:max-w-xs">
              {labelName}
            </span>
            <Badge variant="outline" className="text-[10px] uppercase">
              {status}
            </Badge>
            {isDirty && (
              <span className="text-xs text-amber-600 dark:text-amber-400">• Unsaved</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={undo}
          disabled={historyIndex <= 0}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button variant="ghost" size="icon" onClick={() => setZoom(zoom - 0.3)} title="Zoom Out">
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="w-12 text-center text-xs font-mono">{Math.round(zoom * 35)}%</span>
        <Button variant="ghost" size="icon" onClick={() => setZoom(zoom + 0.3)} title="Zoom In">
          <ZoomIn className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button
          variant={penMode ? 'default' : 'ghost'}
          size="sm"
          className="text-xs h-8"
          onClick={() => toggleGuide('penMode')}
          title="Vector Pen Tool (Click points on canvas, double-click to finish)"
        >
          <PenTool className="mr-1 h-3.5 w-3.5" />
          Pen
        </Button>
        <Button
          variant={showBleed ? 'secondary' : 'ghost'}
          size="sm"
          className="text-xs h-8"
          onClick={() => toggleGuide('showBleed')}
        >
          Bleed
        </Button>
        <Button
          variant={showSafeMargin ? 'secondary' : 'ghost'}
          size="sm"
          className="text-xs h-8"
          onClick={() => toggleGuide('showSafeMargin')}
        >
          Safe
        </Button>
        <Button
          variant={showGrid ? 'secondary' : 'ghost'}
          size="icon"
          className="h-8 w-8"
          onClick={() => toggleGuide('showGrid')}
          title="Toggle Grid"
        >
          <Grid3X3 className="h-4 w-4" />
        </Button>
        <Button
          variant={previewMode ? 'secondary' : 'ghost'}
          size="icon"
          className="h-8 w-8"
          onClick={() => toggleGuide('previewMode')}
          title="Preview Mode"
        >
          {previewMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button variant="ghost" size="icon" onClick={onOpenTemplates} title="Switch Template">
          <LayoutTemplate className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onOpenVersions} title="Version History">
          <History className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onOpenShare} title="Share Label">
          <Share2 className="h-4 w-4" />
        </Button>

        <Button variant="outline" size="sm" onClick={onSave} disabled={saving}>
          <Save className="mr-1.5 h-3.5 w-3.5" />
          {saving ? 'Saving...' : 'Save'}
        </Button>

        {status !== 'active' && (
          <Button variant="secondary" size="sm" onClick={onPublish}>
            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
            Publish
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button size="sm">
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Export
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onExport('png')}>
              PNG (3× Print Quality)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('pdf')}>
              PDF (Print-Ready + Bleed)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('svg')}>
              SVG (Vector)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('json')}>
              JSON (Portable Backup)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport('video')}>
              Video (Frame-by-Frame Animation)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
