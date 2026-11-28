import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsgSync } from '../services/api';
import { Button, Field, Input } from './ui';

export default function ChangePasswordForm({ onDone }) {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirm) return setError('New passwords do not match');
    setBusy(true);
    try {
      await changePassword(form.currentPassword, form.newPassword);
      toast.success('Password changed');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      onDone?.();
    } catch (err) {
      setError(errMsgSync(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Current password" required><Input type="password" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} required /></Field>
      <Field label="New password" required hint="At least 8 characters with upper & lower case, a number and a special character."><Input type="password" autoComplete="new-password" value={form.newPassword} onChange={set('newPassword')} required /></Field>
      <Field label="Confirm new password" required><Input type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} required /></Field>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
      <Button type="submit" loading={busy}>Update password</Button>
    </form>
  );
}
