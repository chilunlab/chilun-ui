export interface CrawledUIBlock {
  id: string;
  kind: 'tailwind' | 'shadow';
  zhTitle: string;
  title: string;
  category: string;
  tags: string[];
  html: string;
  css: string;
}

const blockModules = import.meta.glob<CrawledUIBlock[]>('./ui-blocks/*.json', {
  import: 'default',
});

const blockCache = new Map<string, CrawledUIBlock[]>();

export async function loadUIBlockCategory(catId: string): Promise<CrawledUIBlock[]> {
  if (blockCache.has(catId)) return blockCache.get(catId)!;
  const loader = blockModules[`./ui-blocks/${catId}.json`];
  if (!loader) return [];
  const data = await loader();
  blockCache.set(catId, data);
  return data;
}
