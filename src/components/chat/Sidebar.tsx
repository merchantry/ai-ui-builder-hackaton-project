'use client';

import Link from 'next/link';
import { ChatSummary, SavedSchemaSummary } from '@/types/chat';
import { Button } from '@/components/ui-library';
import styles from './Sidebar.module.css';

interface Props {
  chats: ChatSummary[];
  activeChatId: string | null;
  collapsed: boolean;
  onToggle: () => void;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  schemas: SavedSchemaSummary[];
}

export function Sidebar({ chats, activeChatId, collapsed, onToggle, onSelectChat, onNewChat, schemas }: Props) {
  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.header}>
        {!collapsed && (
          <Button
            variant="outline"
            onClick={onNewChat}
            aria-label="New conversation"
            title="New conversation"
            className={styles.newChatBtn}
          >
            + New chat
          </Button>
        )}
        {collapsed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onNewChat}
            aria-label="New conversation"
            title="New conversation"
            className={styles.toggleBtn}
          >
            +
          </Button>
        )}
        <button className={styles.collapseBtn} onClick={onToggle} aria-label="Toggle sidebar">
          {collapsed ? '»' : '«'}
        </button>
      </div>

      {!collapsed && (
        <div className={styles.sidebarContent}>
          <div className={styles.sectionHeader}>Conversations</div>
          <nav className={styles.conversationsList}>
            {chats.length === 0 && (
              <p className={styles.empty}>No conversations yet</p>
            )}
            {chats.map((chat) => (
              <button
                key={chat.id}
                className={`${styles.item} ${chat.id === activeChatId ? styles.active : ''}`}
                onClick={() => onSelectChat(chat.id)}
                title={chat.title}
              >
                <span className={styles.itemTitle}>{chat.title}</span>
                <span className={styles.itemDate}>
                  {new Date(chat.updatedAt).toLocaleDateString()}
                </span>
              </button>
            ))}
          </nav>

          <div className={styles.sectionHeader}>Saved schemas</div>
          <nav className={styles.list}>
            {schemas.length === 0 && (
              <p className={styles.empty}>No saved schemas yet</p>
            )}
            {schemas.map((s) => (
              <Link
                key={s.id}
                href={`/schema/${s.id}`}
                className={styles.item}
                title={s.name}
              >
                <span className={styles.itemTitle}>{s.name}</span>
                <span className={styles.itemDate}>
                  {new Date(s.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </aside>
  );
}
