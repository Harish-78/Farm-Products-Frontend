export type LayerType =
  | 'text'
  | 'image'
  | 'shape'
  | 'path'
  | 'badge'
  | 'nutrition-table'
  | 'regulatory-block';

export interface CanvasLayer {
  id: string;
  type: LayerType;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number;
  opacity?: number;
  visible?: boolean;
  locked?: boolean;
  text?: string;
  binding?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
  lineHeight?: number;
  shape?: 'rect' | 'circle' | 'line';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
  badgeType?: 'nonveg-mark' | 'veg-mark' | 'ribbon' | 'pill';
  src?: string;
  d?: string;
  viewBox?: string;
  animation?: {
    type: 'none' | 'fade-in' | 'slide-up' | 'zoom-in';
    durationMs?: number;
    delayMs?: number;
  };
}

export interface CanvasDoc {
  widthMm: number;
  heightMm: number;
  bleedMm: number;
  safeMarginMm: number;
  background: { type: 'solid'; color: string };
  layers: CanvasLayer[];
}

export interface PaletteColor {
  name: string;
  hex: string;
  cmyk: { c: number; m: number; y: number; k: number };
  pantone: string | null;
}

export interface Brand {
  id: number;
  name_tamil: string;
  name_english: string;
  tagline_1: string;
  tagline_2: string;
  logo_url: string;
  fssai_no: string;
  address: string;
  customer_care: string;
}

export interface Product {
  id: number;
  brand_id: number;
  name_tamil: string;
  name_english: string;
  category: string;
  net_qty_text: string;
  net_weight_grams: number;
  mrp: string;
  best_before_days: number;
  food_type: 'veg' | 'nonveg' | 'egg';
  usp_badges: string[];
  nutrition: {
    servingSize?: string;
    items?: Array<{ name: string; value: string }>;
  };
  brand_name_tamil?: string;
  brand_name_english?: string;
  fssai_no?: string;
}

export interface Template {
  id: number;
  name: string;
  slug: string;
  description: string;
  canvas_width_mm: number;
  canvas_height_mm: number;
  bleed_mm: number;
  safe_margin_mm: number;
  background_jsonb: { type: 'solid'; color: string };
  palette: PaletteColor[];
  font_pairs: { tamil: string; latin: string };
  zones: any[];
  is_system: boolean;
}

export interface LabelItem {
  id: number;
  product_id: number;
  template_id: number | null;
  name: string;
  status: 'draft' | 'active' | 'archived';
  canvas_jsonb: CanvasDoc;
  thumbnail_url: string;
  version_no: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  product_name?: string;
  product_name_tamil?: string;
  template_name?: string;
  created_by_name?: string;
}

export interface ComplianceIssue {
  code: string;
  severity: 'error' | 'warning';
  message: string;
  layerId?: string;
}

export interface ComplianceResult {
  ok: boolean;
  errors: ComplianceIssue[];
  warnings: ComplianceIssue[];
}
