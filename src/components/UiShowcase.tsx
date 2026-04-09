import { UiRenderer } from '@/components/UiRenderer';
import schema from '@/data/showcase-schema.json';
import type { UISchema } from '@/types/ui-schema';

export function UiShowcase() {
  return <UiRenderer schema={schema as UISchema} />;
}
