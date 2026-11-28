import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button, Field, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { errMsgSync } from '../../services/api';
import { siteConfig } from '../../config/site';

export default function LoginPage() {
  const { admin, login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (admin) return <Navigate to={admin.mustChangePassword ? '/admin/change-password' : '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const a = await login(f.username, f.password);
      nav(a.mustChangePassword ? '/admin/change-password' : '/admin', { replace: true });
    } catch (err) { setError(errMsgSync(err)); } finally { setBusy(false); }
  };

  return (
    <div className="dark-grid flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl border border-[#27272a] bg-[#111114] p-7 shadow-2xl shadow-black/40">
        <div className="mb-7 flex items-center gap-3">
          <img src={siteConfig.logo} alt="" className="h-11 w-11 rounded-xl object-contain" />
          <div><p className="text-lg font-bold tracking-tight text-white">ResourceHub</p><p className="text-xs text-zinc-400">Administration portal</p></div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Username"><Input autoComplete="username" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} required autoFocus /></Field>
          <Field label="Password"><Input type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></Field>
          {error && <p className="rounded-lg border border-[#7f1d2d] bg-[#2a1115] px-3 py-2 text-sm text-[#fecaca]" role="alert">{error}</p>}
          <Button type="submit" loading={busy} className="w-full">Sign in</Button>
        </form>
      </div>
    </div>
  );
}
