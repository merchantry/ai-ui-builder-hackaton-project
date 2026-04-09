import { RefObject } from 'react';
import styles from '@/app/page.module.css';
import { SendIcon } from '@/components/chat/SendIcon';

interface Props {
  input: string;
  loading: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onInput: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
}

export function ChatInput({
  input,
  loading,
  textareaRef,
  onInput,
  onKeyDown,
  onSend,
}: Props) {
  return (
    <div className={styles.inputArea}>
      <textarea
        ref={textareaRef}
        className={styles.textarea}
        rows={1}
        placeholder="Describe a form to build… (Shift+Enter for new line)"
        value={input}
        onChange={onInput}
        onKeyDown={onKeyDown}
        disabled={loading}
      />
      <button
        className={styles.sendBtn}
        onClick={onSend}
        disabled={!input.trim() || loading}
        aria-label="Send message"
      >
        <SendIcon />
      </button>
    </div>
  );
}
