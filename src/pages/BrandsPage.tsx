import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import type { Brand } from '@/types/labelDesigner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function BrandsPage() {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<{ data: Brand[] }>('/brands')
      .then((res) => setBrand(res.data?.[0] || null))
      .catch((err) => toast.error(err.message || 'Failed to load brand'));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brand) return;
    setSaving(true);
    try {
      const res = await apiFetch<{ data: Brand }>(`/brands/${brand.id}`, {
        method: 'PUT',
        body: JSON.stringify(brand),
      });
      setBrand(res.data);
      toast.success('Brand settings updated');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update brand');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Brand Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage Poongodi Natural Farm details and FSSAI license.
          </p>
        </div>

        {brand && (
          <Card>
            <CardHeader>
              <CardTitle>{brand.name_english}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Brand Name (Tamil)</Label>
                  <Input
                    value={brand.name_tamil}
                    onChange={(e) => setBrand({ ...brand, name_tamil: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Brand Name (English)</Label>
                  <Input
                    value={brand.name_english}
                    onChange={(e) => setBrand({ ...brand, name_english: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>FSSAI License No. (14 digits)</Label>
                  <Input
                    value={brand.fssai_no}
                    onChange={(e) => setBrand({ ...brand, fssai_no: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tagline 1</Label>
                  <Input
                    value={brand.tagline_1}
                    onChange={(e) => setBrand({ ...brand, tagline_1: e.target.value })}
                  />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Brand'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
