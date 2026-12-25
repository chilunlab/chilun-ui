export interface BundledIcon {
  n: string;
  b: string;
  w: number;
  h: number;
}

export const ICON_LIB_LOADERS: Record<string, () => Promise<{ default: BundledIcon[] }>> = {
  "lucide": () => import('./icons/lucide.json'),
  "tabler": () => import('./icons/tabler.json'),
  "ph": () => import('./icons/ph.json'),
  "heroicons": () => import('./icons/heroicons.json'),
  "hugeicons": () => import('./icons/hugeicons.json'),
  "icon-park-outline": () => import('./icons/icon-park-outline.json'),
  "fluent": () => import('./icons/fluent.json'),
  "iconoir": () => import('./icons/iconoir.json'),
  "mingcute": () => import('./icons/mingcute.json'),
  "ri": () => import('./icons/ri.json'),
  "solar": () => import('./icons/solar.json'),
  "bi": () => import('./icons/bi.json'),
  "feather": () => import('./icons/feather.json'),
  "simple-icons": () => import('./icons/simple-icons.json'),
};
