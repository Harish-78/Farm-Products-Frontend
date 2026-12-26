import { useState } from 'react';
import type { PaletteColor } from '@/types/labelDesigner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const PRINT_SWATCHES: PaletteColor[] = [
  { name: 'Cream Canvas', hex: '#FAF6EE', cmyk: { c: 0, m: 2, y: 6, k: 2 }, pantone: 'PMS 7527 C' },
  { name: 'Forest Green', hex: '#1F4D36', cmyk: { c: 79, m: 28, y: 76, k: 42 }, pantone: 'PMS 554 C' },
  { name: 'Pantone Gold', hex: '#C69C46', cmyk: { c: 18, m: 34, y: 78, k: 8 }, pantone: 'PMS 7556 C' },
  { name: 'Terracotta', hex: '#B8523B', cmyk: { c: 15, m: 72, y: 75, k: 10 }, pantone: 'PMS 7597 C' },
  { name: 'Sage Leaf', hex: '#587A62', cmyk: { c: 65, m: 32, y: 58, k: 15 }, pantone: 'PMS 556 C' },
  { name: 'Charcoal Ink', hex: '#1E2421', cmyk: { c: 70, m: 58, y: 60, k: 75 }, pantone: 'PMS Black 7 C' },
  { name: 'Pure White', hex: '#FFFFFF', cmyk: { c: 0, m: 0, y: 0, k: 0 }, pantone: null },
];

function cmykToHex(c: number, m: number, y: number, k: number): string {
  const r = Math.round(255 * (1 - c / 100) * (1 - k / 100));
  const g = Math.round(255 * (1 - m / 100) * (1 - k / 100));
  const b = Math.round(255 * (1 - y / 100) * (1 - k / 100));
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function hexToCmyk(hex: string): { c: number; m: number; y: number; k: number } {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return { c: 0, m: 0, y: 0, k: 100 };
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - r - k) / (1 - k)) * 100),
    m: Math.round(((1 - g - k) / (1 - k)) * 100),
    y: Math.round(((1 - b - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

interface CmykPantonePickerProps {
  value: string;
  palette?: PaletteColor[];
  onChange: (hex: string) => void;
}

export function CmykPantonePicker({ value, palette = [], onChange }: CmykPantonePickerProps) {
  const swatches = palette.length > 0 ? palette : PRINT_SWATCHES;
  const [cmyk, setCmyk] = useState(() => hexToCmyk(value || '#1E2421'));

  const matchedSwatch = swatches.find(
    (s) => s.hex.toLowerCase() === (value || '').toLowerCase()
  );

  const updateChannel = (channel: 'c' | 'm' | 'y' | 'k', val: number) => {
    const clamped = Math.max(0, Math.min(100, val || 0));
    const next = { ...cmyk, [channel]: clamped };
    setCmyk(next);
    onChange(cmykToHex(next.c, next.m, next.y, next.k));
  };

  return (
    <div className="space-y-2 rounded-md border p-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="h-5 w-5 rounded border shrink-0"
            style={{ backgroundColor: value }}
          />
          <span className="text-[11px] font-mono">
            {matchedSwatch?.pantone || `CMYK(${cmyk.c},${cmyk.m},${cmyk.y},${cmyk.k})`}
          </span>
        </div>
        <span className="text-[10px] text-muted-foreground font-mono">{value}</span>
      </div>

      {/* Pantone Swatches */}
      <div className="flex flex-wrap gap-1.5">
        {swatches.map((s, idx) => (
          <button
            key={idx}
            type="button"
            title={`${s.name} • ${s.pantone || 'Print'} • CMYK(${s.cmyk.c},${s.cmyk.m},${s.cmyk.y},${s.cmyk.k})`}
            onClick={() => {
              setCmyk(s.cmyk);
              onChange(s.hex);
            }}
            className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
              s.hex.toLowerCase() === (value || '').toLowerCase()
                ? 'ring-2 ring-primary ring-offset-1'
                : ''
            }`}
            style={{ backgroundColor: s.hex }}
          />
        ))}
      </div>

      {/* CMYK Inputs */}
      <div className="grid grid-cols-4 gap-1">
        {(['c', 'm', 'y', 'k'] as const).map((ch) => (
          <div key={ch}>
            <Label className="text-[10px] uppercase text-muted-foreground">{ch}%</Label>
            <Input
              type="number"
              min={0}
              max={100}
              className="h-7 px-1.5 text-[11px] font-mono"
              value={cmyk[ch]}
              onChange={(e) => updateChannel(ch, Number(e.target.value))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
