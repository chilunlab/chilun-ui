export interface CatalogCategory {
  id: string;
  label: string;
  labelEn: string;
}

export interface DemoEntry {
  name: string;
  title: string;
  description: string;
  filePath?: string;
}

export interface CatalogComponent {
  id: string;
  title: string;
  zhTitle: string;
  zhDesc: string;
  category: string;
  dependencies: string[];
  registryDependencies?: string[];
  hasCss: boolean;
  demoCount: number;
  demos: DemoEntry[];
  promptQuick?: string;
  promptFull?: string;
  promptEn?: string;
}

export interface CatalogData {
  brand: string;
  brandFull: string;
  brandEn: string;
  generatedAt: string;
  totalComponents: number;
  totalDemos: number;
  categories: CatalogCategory[];
  components: CatalogComponent[];
}
