import { LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ChangePasswordForm from '../../components/ChangePasswordForm';
import { Badge, Button, Card, PageHeader } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate } from '../../utils/format';

export default function SettingsPage() {
  const { admin, logout } = useAuth();
  const nav = useNavigate();
  const [s, setS] = useState(null);
  useEffect(() => { api.get('/settings').then((r) => setS(r.data.settings)); }, []);
  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" />
      <Card className="mb-5 p-5">
        <h2 className="mb-3 text-sm font-semibold">Account</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <dt className="text-slate-500">Username</dt><dd>{admin?.username}</dd>
          <dt className="text-slate-500">Role</dt><dd>Administrator (only one allowed)</dd>
          <dt className="text-slate-500">Last login</dt><dd>{formatDate(admin?.lastLogin)}</dd>
          <dt className="text-slate-500">Session length</dt><dd>{s?.sessionLength || '…'}</dd>
        </dl>
        <Button variant="secondary" size="sm" icon={LogOut} className="mt-4" onClick={async () => { await logout(); nav('/admin/login'); }}>Log out</Button>
      </Card>
      <Card className="mb-5 p-5"><h2 className="mb-3 text-sm font-semibold">Change password</h2><ChangePasswordForm /></Card>
      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold">Upload rules</h2>
        {s && (
          <>
            <p className="mb-3 text-sm text-slate-600">Maximum file size: <strong>{s.maxFileSizeMb} MB</strong> · CSV/Excel preview limit: <strong>{s.previewMaxRows.toLocaleString()} rows</strong></p>
            <div className="flex flex-wrap gap-1.5">{s.allowedExtensions.map((e) => <Badge key={e}>.{e}</Badge>)}</div>
            <p className="mt-3 text-xs text-slate-500">These limits are configured on the server (see the backend .env file).</p>
          </>
        )}
      </Card>
    </div>
  );
}
