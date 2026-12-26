import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import type { Product, Template, LabelItem } from '@/types/labelDesigner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function LabelCreatePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [productId, setProductId] = useState<string>('');
  const [templateId, setTemplateId] = useState<string>('blank');
  const [customWidthMm, setCustomWidthMm] = useState<number>(120);
  const [customHeightMm, setCustomHeightMm] = useState<number>(180);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: Product[] }>('/products'),
      apiFetch<{ data: Template[] }>('/templates'),
    ])
      .then(([pRes, tRes]) => {
        const pList = pRes.data || [];
        const tList = tRes.data || [];
        setProducts(pList);
        setTemplates(tList);
        if (pList[0]) setProductId(String(pList[0].id));
      })
      .catch((err) => toast.error(err.message || 'Failed to load data'));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || !name.trim()) {
      toast.error('Please enter a label name and select a product');
      return;
    }
    setSubmitting(true);
    try {
      const isBlank = templateId === 'blank';
      const selectedProduct = products.find((p) => String(p.id) === productId);
      const selectedTemplate = isBlank
        ? null
        : templates.find((t) => String(t.id) === templateId);

      const canvas_jsonb = isBlank
        ? {
            widthMm: customWidthMm,
            heightMm: customHeightMm,
            bleedMm: 3,
            safeMarginMm: 5,
            background: { type: 'solid', color: '#FFFFFF' },
            layers: [],
          }
        : {
        widthMm: Number(selectedTemplate?.canvas_width_mm || 120),
        heightMm: Number(selectedTemplate?.canvas_height_mm || 180),
        bleedMm: Number(selectedTemplate?.bleed_mm ?? 3),
        safeMarginMm: Number(selectedTemplate?.safe_margin_mm ?? 5),
        background: selectedTemplate?.background_jsonb || { type: 'solid', color: '#FAF6EE' },
        layers: [
          {
            id: 'brand-ta',
            type: 'text',
            name: 'Brand (Tamil)',
            x: 10,
            y: 10,
            w: 100,
            h: 9,
            text: selectedProduct?.brand_name_tamil || 'பூங்கொடி இயற்கை பண்ணை',
            binding: 'brand.name_tamil',
            fontFamily: selectedTemplate?.font_pairs?.tamil || 'Noto Sans Tamil',
            fontSize: 14,
            fontWeight: 700,
            color: selectedTemplate?.palette?.[1]?.hex || '#1F4D36',
            align: 'center',
            visible: true,
          },
          {
            id: 'product-ta',
            type: 'text',
            name: 'Product (Tamil)',
            x: 10,
            y: 40,
            w: 100,
            h: 12,
            text: selectedProduct?.name_tamil || '',
            binding: 'product.name_tamil',
            fontFamily: selectedTemplate?.font_pairs?.tamil || 'Noto Sans Tamil',
            fontSize: 20,
            fontWeight: 700,
            color: '#1E2421',
            align: 'center',
            visible: true,
          },
          {
            id: 'product-en',
            type: 'text',
            name: 'Product (English)',
            x: 10,
            y: 54,
            w: 100,
            h: 11,
            text: selectedProduct?.name_english || '',
            binding: 'product.name_english',
            fontFamily: selectedTemplate?.font_pairs?.latin || 'Poppins',
            fontSize: 18,
            fontWeight: 700,
            color: selectedTemplate?.palette?.[1]?.hex || '#1F4D36',
            align: 'center',
            visible: true,
          },
        ],
      };

      const res = await apiFetch<{ data: LabelItem }>('/labels', {
        method: 'POST',
        body: JSON.stringify({
          product_id: Number(productId),
          template_id: !isBlank && templateId ? Number(templateId) : null,
          name: name.trim(),
          canvas_jsonb,
        }),
      });
      toast.success('Label created');
      navigate(`/labels/${res.data.id}/edit`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create label');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/labels')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Labels
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Create New Label</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="label-name">Label Name</Label>
                <Input
                  id="label-name"
                  placeholder="e.g. Poongodi Quail Eggs — 24 Pack"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Product</Label>
                <Select value={productId} onValueChange={(v) => setProductId(v ?? '')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name_english} ({p.name_tamil})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Template</Label>
                <Select value={templateId} onValueChange={(v) => setTemplateId(v ?? '')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select template" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blank">
                      Start from Scratch (Blank Canvas — Logo / Custom)
                    </SelectItem>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {t.name} ({t.canvas_width_mm}×{t.canvas_height_mm}mm)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {templateId === 'blank' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Width (mm)</Label>
                    <Input
                      type="number"
                      step="any"
                      value={customWidthMm}
                      onChange={(e) => setCustomWidthMm(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Height (mm)</Label>
                    <Input
                      type="number"
                      step="any"
                      value={customHeightMm}
                      onChange={(e) => setCustomHeightMm(Number(e.target.value))}
                    />
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                <Sparkles className="mr-2 h-4 w-4" />
                {submitting ? 'Creating...' : 'Create & Open Designer'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
