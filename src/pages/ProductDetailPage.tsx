import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import type { Brand, Product } from '@/types/labelDesigner';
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
import { ArrowLeft, Pencil, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const isNew = !id || id === 'new';
  const isEdit = isNew || location.pathname.endsWith('/edit');

  const [brands, setBrands] = useState<Brand[]>([]);
  const [form, setForm] = useState({
    brand_id: 1,
    name_english: '',
    name_tamil: '',
    category: 'Poultry',
    net_qty_text: '',
    net_weight_grams: 0,
    mrp: '',
    best_before_days: 20,
    food_type: 'veg' as 'veg' | 'nonveg' | 'egg',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ data: Brand[] }>('/brands')
      .then((res) => {
        setBrands(res.data || []);
        if (isNew && res.data?.[0]) {
          setForm((f) => ({ ...f, brand_id: res.data[0].id }));
        }
      })
      .catch(() => {});

    if (!isNew && id) {
      apiFetch<{ data: Product[] }>('/products')
        .then((res) => {
          const found = (res.data || []).find((p) => String(p.id) === id);
          if (found) {
            setForm({
              brand_id: found.brand_id,
              name_english: found.name_english,
              name_tamil: found.name_tamil,
              category: found.category || 'Poultry',
              net_qty_text: found.net_qty_text || '',
              net_weight_grams: Number(found.net_weight_grams || 0),
              mrp: found.mrp || '',
              best_before_days: Number(found.best_before_days || 20),
              food_type: found.food_type || 'veg',
            });
          }
        })
        .catch((err) => toast.error(err.message || 'Failed to load product'));
    }
  }, [id, isNew]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isNew) {
        const res = await apiFetch<{ data: Product }>('/products', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        toast.success('Product created');
        navigate(`/products/${res.data.id}`);
      } else {
        await apiFetch(`/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        toast.success('Product updated');
        navigate(`/products/${id}`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate('/products')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
          {!isEdit && id && (
            <Button size="sm" onClick={() => navigate(`/products/${id}/edit`)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit Product
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {isNew ? 'New Product' : isEdit ? 'Edit Product' : form.name_english || 'Product Details'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {brands.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Brand</Label>
                  <Select
                    disabled={!isEdit}
                    value={String(form.brand_id)}
                    onValueChange={(v) => setForm({ ...form, brand_id: Number(v ?? 1) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((b) => (
                        <SelectItem key={b.id} value={String(b.id)}>
                          {b.name_english} ({b.name_tamil})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Product Name (English)</Label>
                  <Input
                    disabled={!isEdit}
                    value={form.name_english}
                    onChange={(e) => setForm({ ...form, name_english: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Product Name (Tamil)</Label>
                  <Input
                    disabled={!isEdit}
                    value={form.name_tamil}
                    onChange={(e) => setForm({ ...form, name_tamil: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Category (e.g. Poultry, Dairy, Farm Produce)</Label>
                  <Input
                    disabled={!isEdit}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Food Type</Label>
                  <Select
                    disabled={!isEdit}
                    value={form.food_type}
                    onValueChange={(v) =>
                      setForm({ ...form, food_type: (v as 'veg' | 'nonveg' | 'egg') ?? 'veg' })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="veg">Veg (Green Square)</SelectItem>
                      <SelectItem value="egg">Egg (Brown Square)</SelectItem>
                      <SelectItem value="nonveg">Non-Veg (Brown Square)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Net Quantity Text</Label>
                  <Input
                    disabled={!isEdit}
                    value={form.net_qty_text}
                    onChange={(e) => setForm({ ...form, net_qty_text: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>MRP (Incl. of all taxes)</Label>
                  <Input
                    disabled={!isEdit}
                    value={form.mrp}
                    onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  />
                </div>
              </div>

              {isEdit && (
                <Button type="submit" disabled={saving}>
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Product'}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
