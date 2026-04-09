'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatSummary, Message } from '@/types/chat';
import {
  sendChatMessage,
  saveChat,
  fetchAllChats,
  fetchChat,
} from '@/services/chatService';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function useChat(initialChatId?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [targetChatId, setTargetChatId] = useState<string | null>(
    initialChatId ?? null,
  );
  const [chatId, setChatId] = useState<string | null>(initialChatId ?? null);
  const [chatLoading, setChatLoading] = useState(!!initialChatId);
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Fetch sidebar list once on mount only
  useEffect(() => {
    fetchAllChats().then(setChats).catch(console.error);
  }, []);

  // Fetch conversation whenever targetChatId changes
  useEffect(() => {
    if (!targetChatId) return;
    setChatLoading(true);
    setMessages([]);
    fetchChat(targetChatId)
      .then((chat) => {
        setMessages(chat.messages);
        setChatId(chat.id);
      })
      .catch(console.error)
      .finally(() => setChatLoading(false));
  }, [targetChatId]);

  // Handle browser back / forward
  useEffect(() => {
    const handler = () => {
      const pathId = window.location.pathname.slice(1);
      if (UUID_REGEX.test(pathId)) {
        setTargetChatId(pathId);
      } else {
        setTargetChatId(null);
        setChatId(null);
        setMessages([]);
      }
    };
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  const updateChatsSummary = (
    id: string,
    firstUserMessage: string,
    now: string,
  ) => {
    setChats((prev) => {
      const exists = prev.some((c) => c.id === id);
      if (exists) {
        return prev
          .map((c) => (c.id === id ? { ...c, updatedAt: now } : c))
          .sort(
            (a, b) =>
              new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
          );
      }
      return [{ id, title: firstUserMessage, updatedAt: now }, ...prev];
    });
  };

  // loadChat: update URL + set targetChatId → triggers fetch effect above
  const loadChat = (id: string) => {
    window.history.pushState(null, '', `/${id}`);
    setTargetChatId(id);
  };

  const newChat = () => {
    window.history.pushState(null, '', '/');
    setTargetChatId(null);
    setChatId(null);
    setMessages([]);
    setInput('');
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages: Message[] = [
      ...messages,
      { role: 'user', content: text },
    ];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      const content = await sendChatMessage(newMessages);
      const finalMessages: Message[] = [
        ...newMessages,
        { role: 'assistant', content },
      ];
      setMessages(finalMessages);

      const id = chatId ?? crypto.randomUUID();
      const isNew = !chatId;
      if (isNew) {
        // Only update URL + saving ID — do NOT set targetChatId (would trigger a fetch)
        setChatId(id);
        window.history.replaceState(null, '', `/${id}`);
      }

      const now = new Date().toISOString();
      const firstUserMessage =
        newMessages.find((m) => m.role === 'user')?.content ??
        'Untitled conversation';
      updateChatsSummary(id, firstUserMessage, now);
      window.dispatchEvent(new Event('chat-updated'));

      saveChat(id, finalMessages).catch(console.error);
    } catch {
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
  };

  return {
    messages,
    input,
    loading,
    chatLoading,
    chats,
    chatId,
    messagesEndRef,
    textareaRef,
    sendMessage,
    handleKeyDown,
    handleInput,
    loadChat,
    newChat,
  };
}
