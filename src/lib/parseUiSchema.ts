import type { UISchema } from "@/types/ui-schema";

export interface ParsedMessage {
  textBefore: string;
  schema: UISchema | null;
  textAfter: string;
}

const stripCodeBlocks = (text: string) =>
  text.replace(/```[\s\S]*?```/g, '').trim();

export function parseMessageContent(content: string): ParsedMessage {
  const match = content.match(/```json\s*([\s\S]*?)```/);

  if (!match) {
    return { textBefore: stripCodeBlocks(content), schema: null, textAfter: '' };
  }

  const jsonBlockStart = match.index!;
  const jsonBlockEnd = jsonBlockStart + match[0].length;

  const textBefore = stripCodeBlocks(content.substring(0, jsonBlockStart));
  const textAfter = stripCodeBlocks(content.substring(jsonBlockEnd));

  let schema: UISchema | null = null;
  try {
    const parsed = JSON.parse(match[1]);
    if (Array.isArray(parsed.elements)) {
      schema = parsed as UISchema;
    }
  } catch {
    // Not valid JSON — fall through
  }

  return { textBefore, schema, textAfter };
}

export function parseUiSchema(content: string): UISchema | null {
  return parseMessageContent(content).schema;
}
