import { BookOpen } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import BatchModuleSelect from '../../components/Selectors';
import ResourceManager from '../../components/ResourceManager';
import { EmptyState, PageHeader } from '../../components/ui';

export default function ResourcesPage() {
  const [params, setParams] = useSearchParams();
  const batchId = params.get('batchId') || '';
  const moduleId = params.get('moduleId') || '';
  return (
    <div>
      <PageHeader title="Resources" subtitle="Choose a batch and module to manage, reorder and publish its resources." />
      <div className="mb-5 grid gap-2 sm:grid-cols-2">
        <BatchModuleSelect batchId={batchId} moduleId={moduleId} onChange={(v) => setParams(Object.fromEntries(Object.entries(v).filter(([, x]) => x)))} />
      </div>
      {moduleId ? <ResourceManager batchId={batchId} moduleId={moduleId} /> : <EmptyState icon={BookOpen} title="Select a batch and module" text="Resources always live inside a module." />}
    </div>
  );
}
