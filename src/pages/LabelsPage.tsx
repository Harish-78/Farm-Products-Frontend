import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import type { LabelItem } from '@/types/labelDesigner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MoreVertical,
  Pencil,
  Copy,
  Archive,
  RotateCcw,
  Trash2,
  Download,
  Tag,
} from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  active: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  archived: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
};

export default function LabelsPage() {
  const navigate = useNavigate();
  const [labels, setLabels] = useState<LabelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('updated_desc');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'archive' | 'delete';
    id: number;
    name: string;
  } | null>(null);

  const fetchLabels = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      params.set('sort', sort);
      const res = await apiFetch<{ data: { items: LabelItem[] } }>(
        `/labels?${params.toString()}`
      );
      setLabels(res.data?.items || []);
    } catch (err: any) {
      toast.error(err.message || 'Failed to load labels');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sort]);

  useEffect(() => {
    fetchLabels();
  }, [fetchLabels]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleDuplicate = async (id: number) => {
    try {
      await apiFetch(`/labels/${id}/duplicate`, { method: 'POST' });
      toast.success('Label duplicated');
      fetchLabels();
    } catch (err: any) {
      toast.error(err.message || 'Failed to duplicate');
    }
  };

  const handleRestore = async (id: number) => {
    try {
      await apiFetch(`/labels/${id}/restore`, { method: 'POST' });
      toast.success('Label restored to draft');
      fetchLabels();
    } catch (err: any) {
      toast.error(err.message || 'Failed to restore');
    }
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    try {
      if (confirmAction.type === 'archive') {
        await apiFetch(`/labels/${confirmAction.id}`, { method: 'DELETE' });
        toast.success('Label archived');
      } else {
        await apiFetch(`/labels/${confirmAction.id}?hard=true`, { method: 'DELETE' });
        toast.success('Label permanently deleted');
      }
      setConfirmAction(null);
      fetchLabels();
    } catch (err: any) {
      toast.error(err.message || 'Action failed');
    }
  };

  const handleBulkArchive = async () => {
    try {
      await Promise.all(
        selectedIds.map((id) => apiFetch(`/labels/${id}`, { method: 'DELETE' }))
      );
      toast.success(`Archived ${selectedIds.length} label(s)`);
      setSelectedIds([]);
      fetchLabels();
    } catch (err: any) {
      toast.error(err.message || 'Bulk archive failed');
    }
  };

  const handleExport = async (id: number, name: string, format: 'pdf' | 'svg' | 'json') => {
    try {
      const response = await fetch(`/api/labels/${id}/export?format=${format}`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.replace(/[^a-zA-Z0-9_-]/g, '_')}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${format.toUpperCase()}`);
    } catch (err: any) {
      toast.error(err.message || 'Export failed');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Label Designer Studio</h1>
            <p className="text-sm text-muted-foreground">
              Design, validate, and export print-ready FSSAI-compliant product labels.
            </p>
          </div>
          <Button onClick={() => navigate('/labels/new')}>
            <Plus className="mr-2 h-4 w-4" />
            New Label
          </Button>
        </div>

        {/* Filters & View Toggle */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search labels or products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? 'all')}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={(v) => setSort(v ?? 'updated_desc')}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="updated_desc">Last Updated</SelectItem>
                <SelectItem value="name_asc">Name (A–Z)</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="created_desc">Newest First</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleBulkArchive}>
                <Archive className="mr-1.5 h-4 w-4" />
                Archive ({selectedIds.length})
              </Button>
            )}
            <div className="flex rounded-md border">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="h-56 animate-pulse bg-muted/40" />
            ))}
          </div>
        ) : labels.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center">
            <Tag className="mb-3 h-10 w-10 text-muted-foreground" />
            <h3 className="text-lg font-semibold">No labels found</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              Create your first label to start designing.
            </p>
            <Button onClick={() => navigate('/labels/new')}>
              <Plus className="mr-2 h-4 w-4" />
              Create your first label
            </Button>
          </Card>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {labels.map((label) => (
              <Card
                key={label.id}
                className="group relative overflow-hidden transition-shadow hover:shadow-md"
              >
                <div className="absolute left-3 top-3 z-10">
                  <Checkbox
                    checked={selectedIds.includes(label.id)}
                    onCheckedChange={() => toggleSelect(label.id)}
                  />
                </div>
                <div
                  className="flex h-40 cursor-pointer flex-col items-center justify-center border-b bg-[#FAF6EE] p-4 text-center dark:bg-muted/30"
                  onClick={() => navigate(`/labels/${label.id}/edit`)}
                >
                  <span className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                    {label.product_name_tamil}
                  </span>
                  <span className="mt-1 text-base font-bold text-foreground">
                    {label.product_name}
                  </span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {label.template_name || 'Custom Template'} • v{label.version_no}
                  </span>
                </div>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <h3
                      className="cursor-pointer truncate font-semibold hover:underline"
                      onClick={() => navigate(`/labels/${label.id}/edit`)}
                    >
                      {label.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className={STATUS_BADGE[label.status]}>
                        {label.status}
                      </Badge>
                      <span>{new Date(label.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/labels/${label.id}/edit`)}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDuplicate(label.id)}>
                        <Copy className="mr-2 h-4 w-4" /> Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport(label.id, label.name, 'pdf')}>
                        <Download className="mr-2 h-4 w-4" /> Export PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport(label.id, label.name, 'svg')}>
                        <Download className="mr-2 h-4 w-4" /> Export SVG
                      </DropdownMenuItem>
                      {label.status === 'archived' ? (
                        <DropdownMenuItem onClick={() => handleRestore(label.id)}>
                          <RotateCcw className="mr-2 h-4 w-4" /> Restore
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onClick={() =>
                            setConfirmAction({ type: 'archive', id: label.id, name: label.name })
                          }
                        >
                          <Archive className="mr-2 h-4 w-4" /> Archive
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() =>
                          setConfirmAction({ type: 'delete', id: label.id, name: label.name })
                        }
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete Permanently
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="divide-y rounded-lg border bg-card">
            {labels.map((label) => (
              <div
                key={label.id}
                className="flex items-center justify-between gap-4 p-4 hover:bg-muted/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Checkbox
                    checked={selectedIds.includes(label.id)}
                    onCheckedChange={() => toggleSelect(label.id)}
                  />
                  <div className="min-w-0">
                    <button
                      className="truncate text-left font-semibold hover:underline"
                      onClick={() => navigate(`/labels/${label.id}/edit`)}
                    >
                      {label.name}
                    </button>
                    <p className="text-xs text-muted-foreground">
                      {label.product_name} ({label.product_name_tamil}) • v{label.version_no}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={STATUS_BADGE[label.status]}>
                    {label.status}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/labels/${label.id}/edit`)}
                  >
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmAction}
        onOpenChange={(open) => !open && setConfirmAction(null)}
        title={confirmAction?.type === 'delete' ? 'Delete Label Permanently?' : 'Archive Label?'}
        description={
          confirmAction?.type === 'delete'
            ? `This will permanently delete "${confirmAction?.name}". This action cannot be undone.`
            : `Archive "${confirmAction?.name}"? You can restore it later.`
        }
        variant={confirmAction?.type === 'delete' ? 'destructive' : 'default'}
        onConfirm={handleConfirm}
      />
    </AdminLayout>
  );
}
