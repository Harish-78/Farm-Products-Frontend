import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { apiFetch } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      apiFetch<{ data: any[] }>('/studio/users'),
      apiFetch<{ data: any[] }>('/studio/audit-logs?limit=50'),
    ])
      .then(([uRes, lRes]) => {
        setUsers(uRes.data || []);
        setLogs(lRes.data || []);
      })
      .catch((err) => toast.error(err.message || 'Owner access required'));
  }, []);

  const handleRoleChange = async (userId: number, studio_role: string) => {
    try {
      await apiFetch(`/studio/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ studio_role }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, studio_role } : u))
      );
      toast.success('Role updated');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update role');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Studio Admin</h1>
          <p className="text-sm text-muted-foreground">
            Manage team roles (Owner / Editor / Viewer) and view audit logs.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Team Roles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                <div>
                  <div className="text-sm font-medium">{u.name}</div>
                  <div className="text-xs text-muted-foreground">{u.email}</div>
                </div>
                <Select
                  value={u.studio_role || 'editor'}
                  onValueChange={(v) => v && handleRoleChange(u.id, v)}
                >
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="owner">Owner</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Audit Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between border-b pb-1.5 last:border-0">
                <span>
                  <strong>{log.user_name || 'System'}</strong> {log.action} {log.entity} #{log.entity_id}
                </span>
                <span className="text-muted-foreground">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
