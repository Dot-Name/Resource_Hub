import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BatchModuleSelect from '../../components/Selectors';
import ModuleManager from '../../components/ModuleManager';
import { EmptyState, PageHeader } from '../../components/ui';
import { FolderOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ModulesPage() {
  const [params, setParams] = useSearchParams();
  const batchId = params.get('batchId') || '';
  const [openNew, setOpenNew] = useState(false);
  useEffect(() => { if (params.get('new')) { if (batchId) setOpenNew(true); else toast('Choose a batch first, then add the module'); const p = new URLSearchParams(params); p.delete('new'); setParams(p, { replace: true }); } }, [params, setParams, batchId]);
  const handled = useCallback(() => setOpenNew(false), []);
  return (
    <div>
      <PageHeader title="Modules" subtitle="Choose a batch to manage and reorder its modules." />
      <div className="mb-5 max-w-sm"><BatchModuleSelect needModule={false} batchId={batchId} onChange={({ batchId: b }) => setParams(b ? { batchId: b } : {})} /></div>
      {batchId ? <ModuleManager batchId={batchId} openNew={openNew} onNewHandled={handled} /> : <EmptyState icon={FolderOpen} title="Select a batch" text="Modules are always managed inside a batch." />}
    </div>
  );
}
