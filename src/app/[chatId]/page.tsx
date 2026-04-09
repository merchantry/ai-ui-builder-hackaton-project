'use client';

import { useParams } from 'next/navigation';
import styles from '../page.module.css';
import { useChat } from '@/hooks/useChat';
import { MessageList } from '@/components/chat/MessageList';
import { ChatInput } from '@/components/chat/ChatInput';

export default function ChatPage() {
  const { chatId } = useParams<{ chatId: string }>();

  const {
    messages,
    input,
    loading,
    chatLoading,
    messagesEndRef,
    textareaRef,
    sendMessage,
    handleKeyDown,
    handleInput,
  } = useChat(chatId);

  return (
    <>
      <header className={styles.header}>
        <h1>AI Form Builder</h1>
      </header>

      <main className={styles.messages}>
        <MessageList
          messages={messages}
          loading={loading}
          chatLoading={chatLoading}
          endRef={messagesEndRef}
        />
      </main>

      <footer className={styles.inputWrapper}>
        <ChatInput
          input={input}
          loading={loading}
          textareaRef={textareaRef}
          onInput={handleInput}
          onKeyDown={handleKeyDown}
          onSend={sendMessage}
        />
      </footer>
    </>
  );
}
