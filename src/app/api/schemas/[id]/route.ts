import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SCHEMAS_DIR = path.join(process.cwd(), 'data', 'schemas');

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const filePath = path.join(SCHEMAS_DIR, `${id}.json`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  return NextResponse.json(JSON.parse(raw));
}
