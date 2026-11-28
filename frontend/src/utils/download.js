import api, { API_BASE, TOKEN_KEY, errMsg } from '../services/api';
import toast from 'react-hot-toast';

// Students: a plain link so the browser's native download manager streams the file (best on mobile).
// Admin (has a token, may need to fetch drafts): authenticated blob download.
export async function downloadResource(resource) {
  const name = resource.file?.originalName || resource.title;
  if (!localStorage.getItem(TOKEN_KEY)) {
    const a = document.createElement('a');
    a.href = `${API_BASE}/files/${resource._id}/download`;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  const t = toast.loading('Preparing download…');
  try {
    const { data } = await api.get(`/files/${resource._id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast.success('Download started', { id: t });
  } catch (e) {
    toast.error(await errMsg(e), { id: t });
  }
}
