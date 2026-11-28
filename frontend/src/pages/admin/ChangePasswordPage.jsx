import { useNavigate } from 'react-router-dom';
import ChangePasswordForm from '../../components/ChangePasswordForm';
import { Card, PageHeader } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function ChangePasswordPage() {
  const { admin } = useAuth();
  const nav = useNavigate();
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Change password" subtitle={admin?.mustChangePassword ? 'For security, you must set a new password before continuing.' : undefined} />
      <Card className="p-5"><ChangePasswordForm onDone={() => nav('/admin', { replace: true })} /></Card>
    </div>
  );
}
