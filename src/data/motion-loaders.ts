export interface CssMicroItem {
  id: string;
  zhTitle: string;
  title: string;
  category: string;
  tags: string[];
  html: string;
  css: string;
}

const microModules = import.meta.glob<CssMicroItem[]>('./css-micro/*.json', {
  import: 'default',
});

const microCache = new Map<string, CssMicroItem[]>();

export async function loadCssMicroPack(packId: string): Promise<CssMicroItem[]> {
  if (microCache.has(packId)) return microCache.get(packId)!;
  const loader = microModules[`./css-micro/${packId}.json`];
  if (!loader) return [];
  const data = await loader();
  microCache.set(packId, data);
  return data;
}
