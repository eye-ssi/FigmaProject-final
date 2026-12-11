export interface BrandItem {
  name: string;
  slug: string;
}

export const BRANDS: BrandItem[] = [
  { name: 'American Crew', slug: 'american-crew' },
  { name: 'Argila Amazonia', slug: 'argila-amazonia' },
  { name: 'BaByliss', slug: 'babyliss' },
  { name: 'Brazilian Blowout', slug: 'brazilian-blowout' },
  { name: 'Denman', slug: 'denman' },
  { name: 'Dyson', slug: 'dyson' },
  { name: 'Kerafill (Formerly Kerasilk)', slug: 'kerafill-formerly-kerasilk' },
  { name: 'TUFT', slug: 'tuft' },
  { name: 'TYMO', slug: 'tymo' },
  { name: 'ALL Brands', slug: '' },
];

export function getBrandBySlug(slug: string): BrandItem | undefined {
  return BRANDS.find((b) => b.slug === slug);
}
