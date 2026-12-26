import { useLabelDesignerStore } from '@/stores/useLabelDesignerStore';
import type { ComplianceResult, PaletteColor } from '@/types/labelDesigner';
import { CompliancePanel } from './CompliancePanel';
import { CmykPantonePicker } from './CmykPantonePicker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface PropertiesPanelProps {
  palette: PaletteColor[];
  compliance: ComplianceResult | null;
}

const BINDING_OPTIONS = [
  { value: 'none', label: 'None (Static)' },
  { value: 'brand.name_tamil', label: 'Brand (Tamil)' },
  { value: 'brand.name_english', label: 'Brand (English)' },
  { value: 'brand.fssai_no', label: 'FSSAI License No.' },
  { value: 'product.name_tamil', label: 'Product (Tamil)' },
  { value: 'product.name_english', label: 'Product (English)' },
  { value: 'product.net_qty_text', label: 'Net Quantity' },
  { value: 'product.mrp', label: 'MRP' },
];

export function PropertiesPanel({ palette, compliance }: PropertiesPanelProps) {
  const { canvas, selectedLayerId, updateLayer, updateCanvas } = useLabelDesignerStore();
  const layer = canvas.layers.find((l) => l.id === selectedLayerId);

  return (
    <div className="flex h-full flex-col border-l bg-card">
      <Tabs defaultValue="properties" className="flex h-full flex-col">
        <TabsList className="grid w-full grid-cols-3 rounded-none border-b">
          <TabsTrigger value="properties" className="text-xs">Props</TabsTrigger>
          <TabsTrigger value="palette" className="text-xs">Palette</TabsTrigger>
          <TabsTrigger value="compliance" className="text-xs">
            FSSAI {compliance && !compliance.ok ? `(${compliance.errors.length})` : ''}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="properties" className="flex-1 overflow-y-auto p-3 space-y-4">
          {!layer ? (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Select a layer on the canvas to edit its properties, or change canvas background:
              </p>
              <div className="space-y-1.5">
                <Label className="text-xs">Canvas Background (CMYK / Pantone)</Label>
                <CmykPantonePicker
                  value={canvas.background?.color || '#FAF6EE'}
                  palette={palette}
                  onChange={(hex) =>
                    updateCanvas((prev) => ({
                      ...prev,
                      background: { type: 'solid', color: hex },
                    }))
                  }
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs font-semibold">{layer.name}</div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px]">X (mm)</Label>
                  <Input
                    type="number"
                    step="any"
                    className="h-8 text-xs font-mono"
                    value={layer.x}
                    onChange={(e) => updateLayer(layer.id, { x: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Y (mm)</Label>
                  <Input
                    type="number"
                    step="any"
                    className="h-8 text-xs font-mono"
                    value={layer.y}
                    onChange={(e) => updateLayer(layer.id, { y: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label className="text-[11px]">W (mm)</Label>
                  <Input
                    type="number"
                    step="any"
                    className="h-8 text-xs font-mono"
                    value={layer.w}
                    onChange={(e) => updateLayer(layer.id, { w: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label className="text-[11px]">H (mm)</Label>
                  <Input
                    type="number"
                    step="any"
                    className="h-8 text-xs font-mono"
                    value={layer.h}
                    onChange={(e) => updateLayer(layer.id, { h: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-[11px]">Animation Preset</Label>
                <Select
                  value={layer.animation?.type || 'none'}
                  onValueChange={(v) =>
                    updateLayer(layer.id, {
                      animation: {
                        type: (v as any) || 'none',
                        durationMs: layer.animation?.durationMs ?? 600,
                        delayMs: layer.animation?.delayMs ?? 0,
                      },
                    })
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="fade-in">Fade In</SelectItem>
                    <SelectItem value="slide-up">Slide Up</SelectItem>
                    <SelectItem value="zoom-in">Zoom In</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {layer.type === 'path' && (
                <div className="space-y-2">
                  <div>
                    <Label className="text-[11px]">SVG Vector Path (d)</Label>
                    <textarea
                      className="w-full rounded-md border bg-background p-2 text-xs font-mono"
                      rows={3}
                      value={layer.d || ''}
                      onChange={(e) => updateLayer(layer.id, { d: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[11px]">Stroke Width</Label>
                      <Input
                        type="number"
                        step="any"
                        className="h-8 text-xs font-mono"
                        value={layer.strokeWidth ?? 1}
                        onChange={(e) =>
                          updateLayer(layer.id, { strokeWidth: Number(e.target.value) })
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {(layer.type === 'text' ||
                layer.type === 'badge' ||
                layer.type === 'nutrition-table' ||
                layer.type === 'regulatory-block') && (
                <>
                  <div className="space-y-1">
                    <Label className="text-[11px]">Text Content</Label>
                    <textarea
                      className="w-full rounded-md border bg-background p-2 text-xs"
                      rows={3}
                      value={layer.text || ''}
                      onChange={(e) => updateLayer(layer.id, { text: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-[11px]">Data Binding</Label>
                    <Select
                      value={layer.binding || 'none'}
                      onValueChange={(v) =>
                        updateLayer(layer.id, { binding: v === 'none' ? undefined : (v ?? undefined) })
                      }
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {BINDING_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="text-xs">
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <Label className="text-[11px]">Font Size (pt)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        className="h-8 text-xs"
                        value={layer.fontSize || 10}
                        onChange={(e) =>
                          updateLayer(layer.id, { fontSize: Number(e.target.value) })
                        }
                      />
                    </div>
                    <div>
                      <Label className="text-[11px]">Color (CMYK / Pantone)</Label>
                      <CmykPantonePicker
                        value={layer.color || '#1E2421'}
                        palette={palette}
                        onChange={(hex) => updateLayer(layer.id, { color: hex })}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="palette" className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-xs font-semibold">Template Print Swatches</div>
          {palette.length === 0 ? (
            <p className="text-xs text-muted-foreground">No swatches defined for this template.</p>
          ) : (
            palette.map((c, i) => (
              <div
                key={i}
                onClick={() => {
                  if (layer) {
                    updateLayer(layer.id, { color: c.hex });
                  }
                }}
                className="flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-muted/50"
              >
                <div
                  className="h-6 w-6 rounded border shrink-0"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate">{c.name}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    {c.hex} {c.pantone ? `• ${c.pantone}` : ''} • CMYK({c.cmyk.c},{c.cmyk.m},
                    {c.cmyk.y},{c.cmyk.k})
                  </div>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="compliance" className="flex-1 overflow-y-auto">
          <CompliancePanel compliance={compliance} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
