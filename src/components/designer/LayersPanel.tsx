import { useLabelDesignerStore } from '@/stores/useLabelDesignerStore';
import type { CanvasLayer } from '@/types/labelDesigner';
import { Button } from '@/components/ui/button';
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Type,
  Square,
  Award,
  ImagePlus,
  PenTool,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

export function LayersPanel() {
  const {
    canvas,
    selectedLayerId,
    selectLayer,
    updateLayer,
    addLayer,
    deleteLayer,
    reorderLayers,
  } = useLabelDesignerStore();

  const handleAddText = () => {
    const layer: CanvasLayer = {
      id: `text-${Date.now()}`,
      type: 'text',
      name: 'New Text',
      x: 15,
      y: 20,
      w: 80,
      h: 10,
      text: 'New Text Block',
      fontFamily: 'Poppins',
      fontSize: 12,
      fontWeight: 600,
      color: '#1E2421',
      align: 'center',
      visible: true,
    };
    addLayer(layer);
  };

  const handleAddShape = () => {
    const layer: CanvasLayer = {
      id: `shape-${Date.now()}`,
      type: 'shape',
      name: 'Rectangle',
      x: 20,
      y: 30,
      w: 40,
      h: 20,
      shape: 'rect',
      fill: '#E8F5EE',
      stroke: '#1F4D36',
      strokeWidth: 0.5,
      borderRadius: 2,
      visible: true,
    };
    addLayer(layer);
  };

  const handleAddBadge = () => {
    const layer: CanvasLayer = {
      id: `badge-${Date.now()}`,
      type: 'badge',
      name: 'USP Badge',
      x: 30,
      y: 70,
      w: 50,
      h: 8,
      badgeType: 'pill',
      fill: '#1F4D36',
      color: '#FFFFFF',
      text: 'Farm Fresh',
      visible: true,
    };
    addLayer(layer);
  };

  const handleAddVectorPath = () => {
    addLayer({
      id: `path-${Date.now()}`,
      type: 'path',
      name: 'Vector Path',
      x: 20,
      y: 25,
      w: 30,
      h: 30,
      d: 'M 50 5 L 61 38 L 95 38 L 68 59 L 78 92 L 50 72 L 22 92 L 32 59 L 5 38 L 39 38 Z',
      viewBox: '0 0 100 100',
      fill: '#C69C46',
      stroke: '#1F4D36',
      strokeWidth: 0.25,
      visible: true,
    });
  };

  const handleAddImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      addLayer({
        id: `image-${Date.now()}`,
        type: 'image',
        name: file.name,
        x: 30,
        y: 30,
        w: 40,
        h: 40,
        src: reader.result,
        visible: true,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="flex h-full flex-col border-r bg-card">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Layers ({canvas.layers.length})
        </span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleAddText} title="Add Text">
            <Type className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleAddShape} title="Add Shape">
            <Square className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleAddBadge} title="Add Badge">
            <Award className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleAddVectorPath} title="Add Vector Path">
            <PenTool className="h-3.5 w-3.5" />
          </Button>
          <label
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-accent"
            title="Upload Image"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <input type="file" accept="image/*" className="hidden" onChange={handleAddImage} />
          </label>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
        {canvas.layers.map((layer, index) => {
          const isSelected = layer.id === selectedLayerId;
          return (
            <div
              key={layer.id}
              onClick={() => selectLayer(layer.id)}
              className={`flex items-center justify-between rounded-md px-2 py-1.5 text-xs cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'hover:bg-muted/60'
              }`}
            >
              <span className="truncate flex-1">{layer.name}</span>
              <div className="flex items-center gap-0.5 ml-1" onClick={(e) => e.stopPropagation()}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  disabled={index === 0}
                  onClick={() => reorderLayers(index, index - 1)}
                >
                  <ArrowUp className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  disabled={index === canvas.layers.length - 1}
                  onClick={() => reorderLayers(index, index + 1)}
                >
                  <ArrowDown className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => updateLayer(layer.id, { visible: layer.visible === false })}
                >
                  {layer.visible === false ? (
                    <EyeOff className="h-3 w-3 text-muted-foreground" />
                  ) : (
                    <Eye className="h-3 w-3" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => updateLayer(layer.id, { locked: !layer.locked })}
                >
                  {layer.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-destructive"
                  onClick={() => deleteLayer(layer.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
