export interface MultiPlatformComponentItem {
  id: string;
  zhTitle: string;
  title: string;
  category: string;
  platform: 'Web & 中后台' | 'Mobile / App' | '微信小程序';
  stack: string;
  previewKind: 'tailwind' | 'weui';
  html: string;
  code: string;
}

const compModules = import.meta.glob<MultiPlatformComponentItem[]>('./components/*.json', {
  import: 'default',
});

const compCache = new Map<string, MultiPlatformComponentItem[]>();

export async function loadComponentCategory(catId: string): Promise<MultiPlatformComponentItem[]> {
  if (compCache.has(catId)) return compCache.get(catId)!;
  const loader = compModules[`./components/${catId}.json`];
  if (!loader) return [];
  const data = await loader();
  compCache.set(catId, data);
  return data;
}
