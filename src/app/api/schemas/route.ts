import { NextResponse, NextRequest } from 'next/server';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

const SCHEMAS_DIR = path.join(process.cwd(), 'data', 'schemas');

function ensureSchemasDir() {
  if (!fs.existsSync(SCHEMAS_DIR)) {
    fs.mkdirSync(SCHEMAS_DIR, { recursive: true });
  }
}

export async function GET() {
  ensureSchemasDir();

  const files = fs.readdirSync(SCHEMAS_DIR).filter((f) => f.endsWith('.json'));

  const summaries = files.map((file) => {
    const raw = fs.readFileSync(path.join(SCHEMAS_DIR, file), 'utf-8');
    const data = JSON.parse(raw);
    return {
      id: data.id as string,
      name: data.name as string,
      createdAt: data.createdAt as string,
    };
  });

  summaries.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return NextResponse.json(summaries);
}

export async function POST(req: NextRequest) {
  ensureSchemasDir();

  const body = await req.json();
  const { name, schema } = body as { name?: string; schema?: unknown };

  if (!name || !schema) {
    return NextResponse.json(
      { error: 'name and schema are required' },
      { status: 400 },
    );
  }

  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const data = { id, name, schema, createdAt };

  fs.writeFileSync(
    path.join(SCHEMAS_DIR, `${id}.json`),
    JSON.stringify(data, null, 2),
  );

  return NextResponse.json(data, { status: 201 });
}
