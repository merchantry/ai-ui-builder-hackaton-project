'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { UiRenderer } from '@/components/UiRenderer';
import type { UISchema } from '@/types/ui-schema';

interface SavedSchemaData {
  id: string;
  name: string;
  schema: UISchema;
  createdAt: string;
}

export default function SchemaPage() {
  const { uuid } = useParams<{ uuid: string }>();
  const [data, setData] = useState<SavedSchemaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!uuid) return;
    let cancelled = false;
    fetch(`/api/schemas/${uuid}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((d: SavedSchemaData) => { if (!cancelled) setData(d); })
      .catch(() => { if (!cancelled) setError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [uuid]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Header */}
      <header className="shrink-0 flex items-center px-6 border-b border-gray-200 dark:border-white/10 gap-4" style={{ height: 57 }}>
        {data && (
          <h1 className="text-lg font-semibold tracking-tight truncate">
            {data.name}
          </h1>
        )}
        {!data && !error && (
          <span className="text-sm opacity-50">Loading…</span>
        )}
      </header>

      {/* Main */}
      <main className="flex-1 overflow-auto flex flex-col items-center justify-start py-12 px-4 gap-6">
        {loading && (
          <p className="text-sm opacity-50">Loading schema…</p>
        )}

        {error && (
          <p className="text-sm text-red-500">Schema not found.</p>
        )}

        {data && (
          <>
            <p className="text-xs opacity-40">
              Saved on {new Date(data.createdAt).toLocaleDateString()}
            </p>
            <UiRenderer schema={data.schema} enableFormData />
          </>
        )}
      </main>
    </div>
  );
}
