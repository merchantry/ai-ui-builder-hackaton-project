import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Chat } from '@/types/chat';

const CHATS_DIR = path.join(process.cwd(), 'data', 'chats');
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ensureChatsDir() {
  if (!fs.existsSync(CHATS_DIR)) {
    fs.mkdirSync(CHATS_DIR, { recursive: true });
  }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'Invalid chat ID' }, { status: 400 });
  }

  const filePath = path.join(CHATS_DIR, `${id}.json`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  return NextResponse.json(JSON.parse(raw) as Chat);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: 'Invalid chat ID' }, { status: 400 });
  }

  ensureChatsDir();

  const { messages } = await req.json();

  const filePath = path.join(CHATS_DIR, `${id}.json`);
  const now = new Date().toISOString();

  let chat: Chat;
  if (fs.existsSync(filePath)) {
    const existing = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Chat;
    chat = { ...existing, messages, updatedAt: now };
  } else {
    chat = { id, messages, createdAt: now, updatedAt: now };
  }

  await fs.promises.writeFile(filePath, JSON.stringify(chat, null, 2), 'utf-8');

  return NextResponse.json({ success: true });
}
