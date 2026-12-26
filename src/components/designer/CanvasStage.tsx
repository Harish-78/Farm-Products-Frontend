import { useRef, useState } from 'react';
import { useLabelDesignerStore } from '@/stores/useLabelDesignerStore';
import type { CanvasLayer } from '@/types/labelDesigner';

type HandleDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export function CanvasStage() {
  const {
    canvas,
    selectedLayerId,
    zoom,
    showBleed,
    showSafeMargin,
    showGrid,
    previewMode,
    penMode,
    selectLayer,
    updateLayer,
    addLayer,
    duplicateLayer,
    deleteLayer,
    reorderLayers,
    toggleGuide,
  } = useLabelDesignerStore();

  const [penPoints, setPenPoints] = useState<Array<{ x: number; y: number }>>([]);

  const [interaction, setInteraction] = useState<{
    mode: 'move' | 'resize' | 'rotate';
    id: string;
    dir?: HandleDir;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    origRot: number;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [snapCenter, setSnapCenter] = useState<{ x: boolean; y: boolean }>({
    x: false,
    y: false,
  });
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    layerId: string;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);

  const pxPerMm = zoom * 1.5;
  const widthPx = canvas.widthMm * pxPerMm;
  const heightPx = canvas.heightMm * pxPerMm;
  const bleedPx = (canvas.bleedMm ?? 3) * pxPerMm;
  const safePx = (canvas.safeMarginMm ?? 5) * pxPerMm;

  const startMove = (e: React.MouseEvent, layer: CanvasLayer) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setContextMenu(null);
    selectLayer(layer.id);
    if (layer.locked || previewMode || editingId === layer.id) return;
    setInteraction({
      mode: 'move',
      id: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.w,
      origH: layer.h,
      origRot: layer.rotation || 0,
    });
  };

  const startResize = (e: React.MouseEvent, layer: CanvasLayer, dir: HandleDir) => {
    e.stopPropagation();
    if (layer.locked || previewMode) return;
    setInteraction({
      mode: 'resize',
      id: layer.id,
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.w,
      origH: layer.h,
      origRot: layer.rotation || 0,
    });
  };

  const startRotate = (e: React.MouseEvent, layer: CanvasLayer) => {
    e.stopPropagation();
    if (layer.locked || previewMode) return;
    setInteraction({
      mode: 'rotate',
      id: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.w,
      origH: layer.h,
      origRot: layer.rotation || 0,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!interaction) return;
    const dxMm = (e.clientX - interaction.startX) / pxPerMm;
    const dyMm = (e.clientY - interaction.startY) / pxPerMm;

    if (interaction.mode === 'move') {
      let nextX = Number((interaction.origX + dxMm).toFixed(6));
      let nextY = Number((interaction.origY + dyMm).toFixed(6));

      const centerX = canvas.widthMm / 2;
      const centerY = canvas.heightMm / 2;
      const layerCenterX = nextX + interaction.origW / 2;
      const layerCenterY = nextY + interaction.origH / 2;

      const snappedX = Math.abs(layerCenterX - centerX) < 1.5;
      const snappedY = Math.abs(layerCenterY - centerY) < 1.5;
      if (snappedX) nextX = centerX - interaction.origW / 2;
      if (snappedY) nextY = centerY - interaction.origH / 2;
      setSnapCenter({ x: snappedX, y: snappedY });

      updateLayer(interaction.id, { x: nextX, y: nextY });
    } else if (interaction.mode === 'resize' && interaction.dir) {
      let { origX: x, origY: y, origW: w, origH: h } = interaction;
      const d = interaction.dir;
      if (d.includes('e')) w = Math.max(4, w + dxMm);
      if (d.includes('s')) h = Math.max(4, h + dyMm);
      if (d.includes('w')) {
        const nw = Math.max(4, w - dxMm);
        x += w - nw;
        w = nw;
      }
      if (d.includes('n')) {
        const nh = Math.max(4, h - dyMm);
        y += h - nh;
        h = nh;
      }
      updateLayer(interaction.id, {
        x: Number(x.toFixed(6)),
        y: Number(y.toFixed(6)),
        w: Number(w.toFixed(6)),
        h: Number(h.toFixed(6)),
      });
    } else if (interaction.mode === 'rotate') {
      const deg = Math.round(interaction.origRot + dxMm * 2);
      updateLayer(interaction.id, { rotation: deg });
    }
  };

  const handleMouseUp = () => {
    setInteraction(null);
    setSnapCenter({ x: false, y: false });
  };

  const handleContextMenu = (e: React.MouseEvent, layerId: string) => {
    e.preventDefault();
    e.stopPropagation();
    selectLayer(layerId);
    setContextMenu({ x: e.clientX, y: e.clientY, layerId });
  };

  const contextLayer = contextMenu
    ? canvas.layers.find((l) => l.id === contextMenu.layerId)
    : null;
  const contextIndex = contextMenu
    ? canvas.layers.findIndex((l) => l.id === contextMenu.layerId)
    : -1;

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (penMode && stageRef.current) {
      const rect = stageRef.current.getBoundingClientRect();
      const xMm = Number(((e.clientX - rect.left) / pxPerMm).toFixed(6));
      const yMm = Number(((e.clientY - rect.top) / pxPerMm).toFixed(6));
      setPenPoints((prev) => [...prev, { x: xMm, y: yMm }]);
      return;
    }
    selectLayer(null);
    setEditingId(null);
    setContextMenu(null);
  };

  const handleCanvasDoubleClick = () => {
    if (!penMode || penPoints.length < 2) return;
    const xs = penPoints.map((p) => p.x);
    const ys = penPoints.map((p) => p.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    const w = Math.max(1, Number((maxX - minX).toFixed(6)));
    const h = Math.max(1, Number((maxY - minY).toFixed(6)));

    const d = penPoints
      .map((p, idx) => {
        const nx = Number((((p.x - minX) / w) * 100).toFixed(3));
        const ny = Number((((p.y - minY) / h) * 100).toFixed(3));
        return `${idx === 0 ? 'M' : 'L'} ${nx} ${ny}`;
      })
      .join(' ') + ' Z';

    addLayer({
      id: `path-${Date.now()}`,
      type: 'path',
      name: 'Custom Vector',
      x: minX,
      y: minY,
      w,
      h,
      d,
      viewBox: '0 0 100 100',
      fill: '#1F4D36',
      stroke: '#C69C46',
      strokeWidth: 0.5,
      visible: true,
    });
    setPenPoints([]);
    toggleGuide('penMode');
  };

  return (
    <div
      className={`relative flex-1 overflow-auto bg-muted/40 p-10 flex items-center justify-center select-none ${
        penMode ? 'cursor-crosshair' : ''
      }`}
      onClick={handleCanvasClick}
      onDoubleClick={handleCanvasDoubleClick}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div
        ref={stageRef}
        className="relative shadow-2xl transition-transform"
        style={{
          width: widthPx,
          height: heightPx,
          backgroundColor: canvas.background?.color || '#FAF6EE',
          backgroundImage:
            showGrid && !previewMode
              ? `linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)`
              : undefined,
          backgroundSize: showGrid ? `${5 * pxPerMm}px ${5 * pxPerMm}px` : undefined,
        }}
      >
        {/* Bleed Guide */}
        {showBleed && !previewMode && (
          <div
            className="pointer-events-none absolute border border-dashed border-red-500/70"
            style={{ inset: -bleedPx }}
          />
        )}

        {/* Safe Margin Guide */}
        {showSafeMargin && !previewMode && (
          <div
            className="pointer-events-none absolute border border-dashed border-blue-500/70"
            style={{ top: safePx, left: safePx, right: safePx, bottom: safePx }}
          />
        )}

        {/* Smart Center Snap Guides */}
        {snapCenter.x && (
          <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px bg-pink-500 z-50" />
        )}
        {snapCenter.y && (
          <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-px bg-pink-500 z-50" />
        )}

        {/* Active Pen Tool Preview */}
        {penMode && penPoints.length > 0 && (
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full z-50 overflow-visible"
            viewBox={`0 0 ${canvas.widthMm} ${canvas.heightMm}`}
          >
            <polyline
              points={penPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#2563EB"
              strokeWidth={0.4}
            />
            {penPoints.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={0.8} fill="#2563EB" />
            ))}
          </svg>
        )}

        {/* Layers */}
        {canvas.layers
          .filter((l) => l.visible !== false)
          .map((layer) => {
            const isSelected = layer.id === selectedLayerId && !previewMode;
            const isEditing = editingId === layer.id;
            const style: React.CSSProperties = {
              position: 'absolute',
              left: layer.x * pxPerMm,
              top: layer.y * pxPerMm,
              width: layer.w * pxPerMm,
              height: layer.h * pxPerMm,
              transform: layer.rotation ? `rotate(${layer.rotation}deg)` : undefined,
              opacity: layer.opacity ?? 1,
              cursor: layer.locked ? 'not-allowed' : isEditing ? 'text' : 'move',
              outline: isSelected ? '1.5px solid #2563EB' : undefined,
            };

            const renderHandles = () =>
              isSelected && !layer.locked ? (
                <>
                  {/* Rotation handle */}
                  <div
                    onMouseDown={(e) => startRotate(e, layer)}
                    title="Drag to rotate"
                    className="absolute -top-6 left-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-white border-2 border-blue-600 cursor-grab shadow"
                  />
                  {(
                    [
                      ['nw', '-top-1.5 -left-1.5 cursor-nwse-resize'],
                      ['n', '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize'],
                      ['ne', '-top-1.5 -right-1.5 cursor-nesw-resize'],
                      ['e', 'top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize'],
                      ['se', '-bottom-1.5 -right-1.5 cursor-nwse-resize'],
                      ['s', '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize'],
                      ['sw', '-bottom-1.5 -left-1.5 cursor-nesw-resize'],
                      ['w', 'top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize'],
                    ] as [HandleDir, string][]
                  ).map(([dir, cls]) => (
                    <div
                      key={dir}
                      onMouseDown={(e) => startResize(e, layer, dir)}
                      className={`absolute h-2.5 w-2.5 rounded-sm bg-white border border-blue-600 ${cls}`}
                    />
                  ))}
                </>
              ) : null;

            if (layer.type === 'shape') {
              return (
                <div
                  key={layer.id}
                  onMouseDown={(e) => startMove(e, layer)}
                  onContextMenu={(e) => handleContextMenu(e, layer.id)}
                  style={{
                    ...style,
                    backgroundColor: layer.fill || 'transparent',
                    border: layer.stroke
                      ? `${Math.max(1, (layer.strokeWidth || 0.5) * pxPerMm)}px solid ${layer.stroke}`
                      : undefined,
                    borderRadius:
                      layer.shape === 'circle'
                        ? '9999px'
                        : `${(layer.borderRadius || 0) * pxPerMm}px`,
                  }}
                >
                  {renderHandles()}
                </div>
              );
            }

            if (layer.type === 'badge') {
              if (layer.badgeType === 'nonveg-mark' || layer.badgeType === 'veg-mark') {
                const markColor = layer.badgeType === 'nonveg-mark' ? '#7B3F00' : '#15803D';
                return (
                  <div
                    key={layer.id}
                    onMouseDown={(e) => startMove(e, layer)}
                    onContextMenu={(e) => handleContextMenu(e, layer.id)}
                    style={{
                      ...style,
                      backgroundColor: '#FFFFFF',
                      border: `2px solid ${markColor}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: '55%',
                        height: '55%',
                        borderRadius: '9999px',
                        backgroundColor: markColor,
                      }}
                    />
                    {renderHandles()}
                  </div>
                );
              }
              return (
                <div
                  key={layer.id}
                  onMouseDown={(e) => startMove(e, layer)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (!layer.locked) setEditingId(layer.id);
                  }}
                  onContextMenu={(e) => handleContextMenu(e, layer.id)}
                  style={{
                    ...style,
                    backgroundColor: layer.fill || '#1F4D36',
                    color: layer.color || '#FFFFFF',
                    borderRadius: '9999px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: Math.max(9, (layer.fontSize || 9) * (pxPerMm / 3)),
                    fontWeight: 600,
                    padding: '0 6px',
                    textAlign: 'center',
                  }}
                >
                  {isEditing ? (
                    <input
                      autoFocus
                      className="w-full bg-transparent text-center outline-none"
                      value={layer.text || ''}
                      onChange={(e) => updateLayer(layer.id, { text: e.target.value })}
                      onBlur={() => setEditingId(null)}
                    />
                  ) : (
                    layer.text
                  )}
                  {renderHandles()}
                </div>
              );
            }

            if (layer.type === 'path' && layer.d) {
              return (
                <div
                  key={layer.id}
                  onMouseDown={(e) => startMove(e, layer)}
                  onContextMenu={(e) => handleContextMenu(e, layer.id)}
                  style={style}
                >
                  <svg
                    viewBox={layer.viewBox || '0 0 100 100'}
                    className="h-full w-full overflow-visible pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <path
                      d={layer.d}
                      fill={layer.fill || 'none'}
                      stroke={layer.stroke || 'none'}
                      strokeWidth={layer.strokeWidth ?? 1}
                    />
                  </svg>
                  {renderHandles()}
                </div>
              );
            }

            if (layer.type === 'image' && layer.src) {
              return (
                <div
                  key={layer.id}
                  onMouseDown={(e) => startMove(e, layer)}
                  onContextMenu={(e) => handleContextMenu(e, layer.id)}
                  style={style}
                >
                  <img
                    src={layer.src}
                    alt={layer.name}
                    className="h-full w-full object-contain pointer-events-none"
                    draggable={false}
                  />
                  {renderHandles()}
                </div>
              );
            }

            return (
              <div
                key={layer.id}
                onMouseDown={(e) => startMove(e, layer)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (!layer.locked) setEditingId(layer.id);
                }}
                onContextMenu={(e) => handleContextMenu(e, layer.id)}
                style={{
                  ...style,
                  fontFamily: layer.fontFamily || 'Noto Sans Tamil, Poppins, sans-serif',
                  fontSize: Math.max(8, (layer.fontSize || 10) * (pxPerMm / 3.2)),
                  fontWeight: layer.fontWeight || 400,
                  color: layer.color || '#111827',
                  textAlign: layer.align || 'left',
                  lineHeight: layer.lineHeight || 1.25,
                  letterSpacing: layer.letterSpacing ? `${layer.letterSpacing}px` : undefined,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {isEditing ? (
                  <textarea
                    autoFocus
                    className="h-full w-full resize-none bg-transparent outline-none"
                    style={{ textAlign: layer.align || 'left' }}
                    value={layer.text || ''}
                    onChange={(e) => updateLayer(layer.id, { text: e.target.value })}
                    onBlur={() => setEditingId(null)}
                  />
                ) : (
                  layer.text
                )}
                {renderHandles()}
              </div>
            );
          })}
      </div>

      {/* Right-Click Context Menu */}
      {contextMenu && contextLayer && (
        <div
          className="fixed z-50 w-44 rounded-md border bg-popover p-1 text-xs shadow-lg"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="w-full rounded px-2 py-1.5 text-left hover:bg-muted"
            onClick={() => {
              duplicateLayer(contextLayer.id);
              setContextMenu(null);
            }}
          >
            Duplicate
          </button>
          <button
            className="w-full rounded px-2 py-1.5 text-left hover:bg-muted"
            onClick={() => {
              if (contextIndex < canvas.layers.length - 1) {
                reorderLayers(contextIndex, canvas.layers.length - 1);
              }
              setContextMenu(null);
            }}
          >
            Bring to Front
          </button>
          <button
            className="w-full rounded px-2 py-1.5 text-left hover:bg-muted"
            onClick={() => {
              if (contextIndex > 0) {
                reorderLayers(contextIndex, 0);
              }
              setContextMenu(null);
            }}
          >
            Send to Back
          </button>
          <button
            className="w-full rounded px-2 py-1.5 text-left hover:bg-muted"
            onClick={() => {
              updateLayer(contextLayer.id, { locked: !contextLayer.locked });
              setContextMenu(null);
            }}
          >
            {contextLayer.locked ? 'Unlock' : 'Lock'}
          </button>
          <button
            className="w-full rounded px-2 py-1.5 text-left text-destructive hover:bg-muted"
            onClick={() => {
              deleteLayer(contextLayer.id);
              setContextMenu(null);
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
