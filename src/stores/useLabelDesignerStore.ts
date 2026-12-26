import { create } from 'zustand';
import type { CanvasDoc, CanvasLayer } from '@/types/labelDesigner';

interface DesignerState {
  canvas: CanvasDoc;
  selectedLayerId: string | null;
  zoom: number;
  showBleed: boolean;
  showSafeMargin: boolean;
  showGrid: boolean;
  previewMode: boolean;
  penMode: boolean;
  isDirty: boolean;
  history: CanvasDoc[];
  historyIndex: number;

  setCanvas: (doc: CanvasDoc, resetHistory?: boolean) => void;
  updateCanvas: (updater: (prev: CanvasDoc) => CanvasDoc) => void;
  selectLayer: (id: string | null) => void;
  updateLayer: (id: string, patch: Partial<CanvasLayer>) => void;
  addLayer: (layer: CanvasLayer) => void;
  deleteLayer: (id: string) => void;
  duplicateLayer: (id: string) => void;
  reorderLayers: (fromIndex: number, toIndex: number) => void;
  undo: () => void;
  redo: () => void;
  setZoom: (zoom: number) => void;
  toggleGuide: (guide: 'showBleed' | 'showSafeMargin' | 'showGrid' | 'previewMode' | 'penMode') => void;
  markClean: () => void;
}

const DEFAULT_CANVAS: CanvasDoc = {
  widthMm: 120,
  heightMm: 180,
  bleedMm: 3,
  safeMarginMm: 5,
  background: { type: 'solid', color: '#FAF6EE' },
  layers: [],
};

export const useLabelDesignerStore = create<DesignerState>((set, get) => ({
  canvas: DEFAULT_CANVAS,
  selectedLayerId: null,
  zoom: 2.8,
  showBleed: true,
  showSafeMargin: true,
  showGrid: false,
  previewMode: false,
  penMode: false,
  isDirty: false,
  history: [DEFAULT_CANVAS],
  historyIndex: 0,

  setCanvas: (doc, resetHistory = true) =>
    set({
      canvas: doc,
      selectedLayerId: null,
      isDirty: false,
      ...(resetHistory ? { history: [doc], historyIndex: 0 } : {}),
    }),

  updateCanvas: (updater) => {
    const { canvas, history, historyIndex } = get();
    const next = updater(canvas);
    const trimmed = history.slice(0, historyIndex + 1);
    const nextHistory = [...trimmed, next].slice(-50);
    set({
      canvas: next,
      isDirty: true,
      history: nextHistory,
      historyIndex: nextHistory.length - 1,
    });
  },

  selectLayer: (id) => set({ selectedLayerId: id }),

  updateLayer: (id, patch) => {
    get().updateCanvas((prev) => ({
      ...prev,
      layers: prev.layers.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  },

  addLayer: (layer) => {
    get().updateCanvas((prev) => ({
      ...prev,
      layers: [...prev.layers, layer],
    }));
    set({ selectedLayerId: layer.id });
  },

  deleteLayer: (id) => {
    get().updateCanvas((prev) => ({
      ...prev,
      layers: prev.layers.filter((l) => l.id !== id),
    }));
    if (get().selectedLayerId === id) {
      set({ selectedLayerId: null });
    }
  },

  duplicateLayer: (id) => {
    const layer = get().canvas.layers.find((l) => l.id === id);
    if (!layer) return;
    const copy: CanvasLayer = {
      ...layer,
      id: `${layer.type}-${Date.now()}`,
      name: `${layer.name} (Copy)`,
      x: layer.x + 4,
      y: layer.y + 4,
    };
    get().addLayer(copy);
  },

  reorderLayers: (fromIndex, toIndex) => {
    get().updateCanvas((prev) => {
      const next = [...prev.layers];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, layers: next };
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    set({
      canvas: history[prevIdx],
      historyIndex: prevIdx,
      isDirty: true,
    });
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    set({
      canvas: history[nextIdx],
      historyIndex: nextIdx,
      isDirty: true,
    });
  },

  setZoom: (zoom) => set({ zoom: Math.min(6, Math.max(0.8, zoom)) }),

  toggleGuide: (guide) => set((s) => ({ [guide]: !s[guide] })),

  markClean: () => set({ isDirty: false }),
}));
