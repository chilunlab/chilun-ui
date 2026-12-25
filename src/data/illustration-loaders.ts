export interface IllustrationItem {
  id: string;
  title: string;
  zhTitle: string;
  category: string;
  license: string;
  pack: string;
  svg: string;
}

export interface TexturePatternItem {
  id: string;
  kind: 'hero-svg' | 'shadow-pattern' | 'css-inline';
  title: string;
  zhTitle: string;
  category: string;
  template?: string;
  html?: string;
  css?: string;
}

const packModules = import.meta.glob<IllustrationItem[]>('./illustrations/*.json', {
  import: 'default',
});

const packCache = new Map<string, IllustrationItem[]>();

export async function loadIllustrationPack(packId: string): Promise<IllustrationItem[]> {
  if (packCache.has(packId)) return packCache.get(packId)!;
  const loader = packModules[`./illustrations/${packId}.json`];
  if (!loader) return [];
  const data = await loader();
  packCache.set(packId, data);
  return data;
}

let patternsCache: TexturePatternItem[] | null = null;

export async function loadAllTexturePatterns(): Promise<TexturePatternItem[]> {
  if (patternsCache) return patternsCache;
  const mod = await import('./svg-patterns.json');
  const raw = (mod.default || mod) as { patterns: TexturePatternItem[] };
  patternsCache = raw.patterns || [];
  return patternsCache;
}
