import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Chat } from '@/types/chat';

const CHATS_DIR = path.join(process.cwd(), 'data', 'chats');

function ensureChatsDir() {
  if (!fs.existsSync(CHATS_DIR)) {
    fs.mkdirSync(CHATS_DIR, { recursive: true });
  }
}

export async function GET() {
  ensureChatsDir();

  const files = fs.readdirSync(CHATS_DIR).filter((f) => f.endsWith('.json'));

  const summaries = files.map((file) => {
    const raw = fs.readFileSync(path.join(CHATS_DIR, file), 'utf-8');
    const chat = JSON.parse(raw) as Chat;
    const firstUserMessage = chat.messages.find((m) => m.role === 'user');
    return {
      id: chat.id,
      title: firstUserMessage?.content ?? 'Untitled conversation',
      updatedAt: chat.updatedAt,
    };
  });

  summaries.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );

  return NextResponse.json(summaries);
}
