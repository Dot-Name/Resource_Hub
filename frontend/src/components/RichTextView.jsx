import DOMPurify from 'dompurify';
import { ClipboardCopy } from 'lucide-react';
import { useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { copyText } from '../utils/clipboard';
import { Button } from './ui';

export default function RichTextView({ html }) {
  const ref = useRef(null);
  const clean = useMemo(() => DOMPurify.sanitize(html || ''), [html]);
  const copy = async () => {
    const ok = await copyText(ref.current?.innerText || '', clean);
    ok ? toast.success('Content copied to clipboard') : toast.error('Copy failed');
  };
  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button variant="secondary" size="sm" icon={ClipboardCopy} onClick={copy}>Copy content</Button>
      </div>
      <div ref={ref} className="rich" dangerouslySetInnerHTML={{ __html: clean || '<p><em>No content yet.</em></p>' }} />
    </div>
  );
}
