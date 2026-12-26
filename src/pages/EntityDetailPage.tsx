import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Pencil, Save } from 'lucide-react';
import { toast } from 'sonner';

type EntityKind = 'quails' | 'feeds' | 'expenses' | 'orders';

const ENTITY_CONFIG: Record<
  EntityKind,
  { title: string; listEndpoint: string; updateEndpoint: (id: string) => string; backPath: string }
> = {
  quails: {
    title: 'Livestock / Poultry',
    listEndpoint: '/farm/livestock',
    updateEndpoint: (id) => `/farm/livestock/${id}`,
    backPath: '/quails',
  },
  feeds: {
    title: 'Feed',
    listEndpoint: '/farm/feeds',
    updateEndpoint: (id) => `/farm/feeds/${id}`,
    backPath: '/feeds',
  },
  expenses: {
    title: 'Expense',
    listEndpoint: '/farm/expenses',
    updateEndpoint: (id) => `/farm/expenses/${id}`,
    backPath: '/expenses',
  },
  orders: {
    title: 'Order',
    listEndpoint: '/orders',
    updateEndpoint: (id) => `/orders/${id}`,
    backPath: '/orders',
  },
};

export default function EntityDetailPage({ kind }: { kind: EntityKind }) {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const cfg = ENTITY_CONFIG[kind];
  const isEdit = location.pathname.endsWith('/edit');

  const [record, setRecord] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiFetch<any>(cfg.listEndpoint)
      .then((res) => {
        const list: any[] = Array.isArray(res)
          ? res
          : (Object.values(res || {}).find(Array.isArray) as any[]) || [];
        const found = list.find((item: any) => String(item.id) === id);
        setRecord(found || null);
      })
      .catch((err) => toast.error(err.message || `Failed to load ${cfg.title}`))
      .finally(() => setLoading(false));
  }, [id, cfg.listEndpoint, cfg.title]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !record) return;
    setSaving(true);
    try {
      await apiFetch(cfg.updateEndpoint(id), {
        method: 'PATCH',
        body: JSON.stringify(record),
      });
      toast.success(`${cfg.title} updated`);
      navigate(`${cfg.backPath}/${id}`);
    } catch (err: any) {
      toast.error(err.message || `Failed to update ${cfg.title}`);
    } finally {
      setSaving(false);
    }
  };

  const editableKeys = record
    ? Object.keys(record).filter(
        (k) =>
          ![
            'id',
            'created_at',
            'updated_at',
            'deleted_at',
            'created_by',
            'updated_by',
            'deleted_by',
            'is_deleted',
            'user_id',
          ].includes(k)
      )
    : [];

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate(cfg.backPath)}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to {cfg.title}
          </Button>
          {!isEdit && id && record && (
            <Button size="sm" onClick={() => navigate(`${cfg.backPath}/${id}/edit`)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit {cfg.title}
            </Button>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {isEdit ? `Edit ${cfg.title} #${id}` : `${cfg.title} #${id}`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : !record ? (
              <p className="text-sm text-muted-foreground">Record not found.</p>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {editableKeys.map((key) => {
                    const val = record[key];
                    if (typeof val === 'object' && val !== null) return null;
                    return (
                      <div key={key} className="rounded-lg border bg-muted/20 p-3 space-y-1.5">
                        <Label className="capitalize text-[11px] font-semibold text-muted-foreground">
                          {key.replace(/_/g, ' ')}
                        </Label>
                        {isEdit ? (
                          <Input
                            value={val ?? ''}
                            onChange={(e) =>
                              setRecord({ ...record, [key]: e.target.value })
                            }
                          />
                        ) : (
                          <div className="text-sm font-medium text-foreground">
                            {val === '' || val === null || val === undefined ? '—' : String(val)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {isEdit && (
                  <Button type="submit" disabled={saving}>
                    <Save className="mr-2 h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
