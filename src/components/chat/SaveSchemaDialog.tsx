'use client';

import { useState } from 'react';
import { Button } from '@/components/ui-library';
import type { UISchema } from '@/types/ui-schema';

interface Props {
  schema: UISchema;
  onClose: () => void;
  onSaved?: () => void;
}

export function SaveSchemaDialog({ schema, onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a name for the schema.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/schemas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed, schema }),
      });
      if (!res.ok) throw new Error('Failed to save schema');
      const saved = await res.json() as { id: string; name: string; createdAt: string };
      window.dispatchEvent(new CustomEvent('schema-saved', { detail: saved }));
      onSaved?.();
      onClose();
    } catch {
      setError('Failed to save schema. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />
      {/* Modal */}
      <div className="relative bg-background border border-gray-200 dark:border-white/10 rounded-xl p-6 w-full max-w-sm shadow-xl flex flex-col gap-4 z-10 mx-4">
        <h2 className="text-base font-semibold">Save schema</h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="schema-name" className="text-sm font-medium">
            Schema name
          </label>
          <input
            id="schema-name"
            type="text"
            autoFocus
            placeholder="e.g. Contact Form"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') onClose();
            }}
            className="border border-gray-200 dark:border-white/15 rounded-lg px-3 py-2 text-sm bg-background text-foreground outline-none focus:border-blue-500 transition-colors"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSave} loading={saving}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
