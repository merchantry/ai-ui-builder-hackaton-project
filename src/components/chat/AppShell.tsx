'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import type { ChatSummary, SavedSchemaSummary } from '@/types/chat';
import styles from './AppShell.module.css';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [schemas, setSchemas] = useState<SavedSchemaSummary[]>([]);
  const pathname = usePathname();
  const router = useRouter();

  const fetchChats = useCallback(() => {
    fetch('/api/chats')
      .then((r) => r.json())
      .then(setChats)
      .catch(console.error);
  }, []);

  const fetchSchemas = useCallback(() => {
    fetch('/api/schemas')
      .then((r) => r.json())
      .then(setSchemas)
      .catch(console.error);
  }, []);

  // Refresh both lists on mount and whenever the pathname changes (sidebar navigation)
  useEffect(() => {
    fetchChats();
    fetchSchemas();
  }, [fetchChats, fetchSchemas, pathname]);

  // Refresh chats when a new chat is created inside a page (pushState-based)
  useEffect(() => {
    window.addEventListener('chat-updated', fetchChats);
    return () => window.removeEventListener('chat-updated', fetchChats);
  }, [fetchChats]);

  // Add newly saved schema directly to the local list without re-fetching
  useEffect(() => {
    const handler = (e: Event) => {
      const { id, name, createdAt } = (e as CustomEvent<{ id: string; name: string; createdAt: string }>).detail;
      setSchemas((prev) => [{ id, name, createdAt }, ...prev]);
    };
    window.addEventListener('schema-saved', handler);
    return () => window.removeEventListener('schema-saved', handler);
  }, []);

  const segment = pathname.split('/')[1] ?? '';
  const activeChatId = UUID_REGEX.test(segment) ? segment : null;

  return (
    <div className={styles.shell}>
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        onSelectChat={(id) => router.push(`/${id}`)}
        onNewChat={() => router.push('/')}
        schemas={schemas}
      />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
