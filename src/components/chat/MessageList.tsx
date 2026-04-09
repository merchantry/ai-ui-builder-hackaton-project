import { RefObject, useState } from 'react';
import { Message } from '@/types/chat';
import { UiRenderer } from '@/components/UiRenderer';
import { parseMessageContent } from '@/lib/parseUiSchema';
import { Button } from '@/components/ui-library';
import { SaveSchemaDialog } from '@/components/chat/SaveSchemaDialog';
import type { UISchema } from '@/types/ui-schema';
import styles from '@/app/page.module.css';

interface Props {
  messages: Message[];
  loading: boolean;
  chatLoading?: boolean;
  endRef: RefObject<HTMLDivElement | null>;
  onSchemaSaved?: () => void;
}

export function MessageList({ messages, loading, chatLoading, endRef, onSchemaSaved }: Props) {
  const [dialogSchema, setDialogSchema] = useState<UISchema | null>(null);
  if (chatLoading) {
    return (
      <div className={styles.chatLoadingScreen}>
        <div className={styles.typing}>
          <span /><span /><span />
        </div>
      </div>
    );
  }

  return (
    <>
      {messages.length === 0 && !loading && (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Build a form with AI</p>
          <ul className={styles.emptyTips}>
            <li>
              💬 Describe the form you need &mdash;{' '}
              <em>
                &ldquo;Create a contact form with name, email and message
                fields&rdquo;
              </em>
            </li>

            <li>
              ✏️ Iterate on the result &mdash;{' '}
              <em>
                &ldquo;Make the email field required and add a phone number
                field&rdquo;
              </em>
            </li>
            <li>💾 Save the schema once you&apos;re happy with the form</li>
          </ul>
        </div>
      )}

      {messages.map((msg, i) => {
        const isUser = msg.role === 'user';
        const parsed = isUser ? null : parseMessageContent(msg.content);
        const schema = parsed?.schema ?? null;

        return (
          <div
            key={i}
            className={`${styles.messageRow} ${isUser ? styles.userRow : styles.assistantRow} ${
              schema ? styles.assistantRowWithSchema : ''
            }`}
          >
            <div
              className={`${styles.bubble} ${isUser ? styles.userBubble : styles.assistantBubble} ${
                schema ? styles.showcaseBubble : ''
              }`}
            >
              {isUser ? (
                msg.content
              ) : (
                <div className="flex flex-col gap-4">
                  {parsed?.textBefore && <div>{parsed.textBefore}</div>}
                  {schema && <UiRenderer schema={schema} />}
                  {parsed?.textAfter && <div>{parsed.textAfter}</div>}
                  {schema && (
                    <div className={styles.saveSchemaDivider}>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setDialogSchema(schema)}
                      >
                        Save schema
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {loading && (
        <div className={`${styles.messageRow} ${styles.assistantRow}`}>
          <div
            className={`${styles.bubble} ${styles.assistantBubble} ${styles.typing}`}
          >
            <span />
            <span />
            <span />
          </div>
        </div>
      )}

      <div ref={endRef} />

      {dialogSchema && (
        <SaveSchemaDialog
          schema={dialogSchema}
          onClose={() => setDialogSchema(null)}
          onSaved={onSchemaSaved}
        />
      )}
    </>
  );
}
