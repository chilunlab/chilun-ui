export interface DesignSystemFull {
  id: string;
  name: string;
  designMd: string;
}

const dsModules = import.meta.glob<DesignSystemFull>('./design-systems/*.json', {
  import: 'default',
});

const dsCache = new Map<string, DesignSystemFull>();

export async function loadDesignSystemFull(id: string): Promise<DesignSystemFull | null> {
  if (dsCache.has(id)) return dsCache.get(id)!;
  const loader = dsModules[`./design-systems/${id}.json`];
  if (!loader) return null;
  const data = await loader();
  dsCache.set(id, data);
  return data;
}
